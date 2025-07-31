import OpenAI from "openai";
import fs from "fs";
import * as XLSX from "xlsx";
import csv from "csv-parser";
import { Readable } from "stream";

// Dynamic import for pdf-parse to avoid module loading issues
let pdfParse: any = null;
const loadPdfParse = async () => {
  if (!pdfParse) {
    try {
      pdfParse = (await import("pdf-parse")).default;
    } catch (error) {
      console.warn("PDF parsing not available:", error);
    }
  }
  return pdfParse;
};

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface ProcessedTransaction {
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  confidence: number;
}

export interface ProcessingResult {
  totalTransactions: number;
  processedTransactions: ProcessedTransaction[];
  errors: string[];
  summary: {
    totalIncome: number;
    totalExpenses: number;
    categoriesFound: string[];
  };
}

class BankStatementProcessor {
  private async extractTextFromPDF(buffer: Buffer): Promise<string> {
    try {
      const parser = await loadPdfParse();
      if (!parser) {
        throw new Error('PDF parser não disponível');
      }
      const data = await parser(buffer);
      return data.text;
    } catch (error) {
      throw new Error('Erro ao processar PDF: formato não suportado');
    }
  }

  private async extractDataFromExcel(buffer: Buffer): Promise<string> {
    try {
      const workbook = XLSX.read(buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      
      // Convert to text format for AI processing
      return jsonData.map((row: any[]) => row.join('\t')).join('\n');
    } catch (error) {
      throw new Error('Erro ao processar planilha: formato não suportado');
    }
  }

  private async extractDataFromCSV(buffer: Buffer): Promise<string> {
    try {
      const results: any[] = [];
      const stream = Readable.from(buffer.toString());
      
      return new Promise((resolve, reject) => {
        stream
          .pipe(csv())
          .on('data', (data) => results.push(data))
          .on('end', () => {
            // Convert to text format for AI processing
            const text = results.map(row => Object.values(row).join('\t')).join('\n');
            resolve(text);
          })
          .on('error', reject);
      });
    } catch (error) {
      throw new Error('Erro ao processar CSV: formato não suportado');
    }
  }

  private async extractDataFromOFX(buffer: Buffer): Promise<string> {
    try {
      // Simple OFX parsing - extract transaction data
      const content = buffer.toString();
      const transactions = [];
      
      // Basic OFX transaction extraction (can be enhanced)
      const transactionMatches = content.match(/<STMTTRN>[\s\S]*?<\/STMTTRN>/g) || [];
      
      for (const match of transactionMatches) {
        const dateMatch = match.match(/<DTPOSTED>(\d+)/);
        const amountMatch = match.match(/<TRNAMT>([-\d.]+)/);
        const descMatch = match.match(/<NAME>(.*?)<\/NAME>/);
        
        if (dateMatch && amountMatch && descMatch) {
          const date = dateMatch[1].substring(0, 8); // YYYYMMDD
          const amount = amountMatch[1];
          const description = descMatch[1];
          
          transactions.push(`${date}\t${description}\t${amount}`);
        }
      }
      
      return transactions.join('\n');
    } catch (error) {
      throw new Error('Erro ao processar OFX: formato não suportado');
    }
  }

  private async extractRawData(file: Express.Multer.File): Promise<string> {
    const buffer = file.buffer;
    const fileType = file.mimetype;
    const fileName = file.originalname.toLowerCase();

    if (fileType === 'application/pdf') {
      return this.extractTextFromPDF(buffer);
    } else if (fileType.includes('sheet') || fileType.includes('excel')) {
      return this.extractDataFromExcel(buffer);
    } else if (fileType === 'text/csv' || fileName.endsWith('.csv')) {
      return this.extractDataFromCSV(buffer);
    } else if (fileName.endsWith('.ofx') || fileType === 'application/x-ofx') {
      return this.extractDataFromOFX(buffer);
    } else {
      throw new Error('Formato de arquivo não suportado');
    }
  }

  private async processWithAI(rawData: string): Promise<ProcessedTransaction[]> {
    try {
      const prompt = `
Você é um especialista em análise de extratos bancários brasileiros. Analise os dados do extrato fornecido e extraia as transações financeiras.

Dados do extrato:
${rawData.substring(0, 8000)} // Limitar para não exceder token limit

Para cada transação identificada, extraia:
1. Data (formato YYYY-MM-DD)
2. Descrição da transação
3. Valor (positivo para receitas, negativo para despesas)
4. Tipo: "income" ou "expense"
5. Categoria sugerida baseada na descrição
6. Nível de confiança (0-1) na extração

Categorias sugeridas:
- Alimentação, Transporte, Saúde, Educação, Lazer, Moradia, Vestuário
- Salário, Freelance, Investimentos, Vendas, Outros

Responda APENAS em JSON válido no formato:
{
  "transactions": [
    {
      "date": "2024-01-15",
      "description": "Compra supermercado",
      "amount": -150.00,
      "type": "expense",
      "category": "Alimentação",
      "confidence": 0.95
    }
  ]
}

Ignore linhas de cabeçalho, totais e informações irrelevantes. Foque apenas nas transações reais.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "Você é um especialista em análise de dados financeiros. Responda apenas em JSON válido."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 3000,
      });

      const result = JSON.parse(response.choices[0].message.content || '{"transactions": []}');
      
      return result.transactions.map((t: any) => ({
        date: t.date,
        description: t.description,
        amount: parseFloat(t.amount),
        type: t.amount >= 0 ? 'income' : 'expense',
        category: t.category || 'Outros',
        confidence: t.confidence || 0.5
      }));
    } catch (error) {
      console.error("Error processing with AI:", error);
      throw new Error('Erro ao processar dados com IA');
    }
  }

  async processFile(file: Express.Multer.File): Promise<ProcessingResult> {
    try {
      // Extract raw data from file
      const rawData = await this.extractRawData(file);
      
      if (!rawData || rawData.trim().length === 0) {
        throw new Error('Nenhum dado encontrado no arquivo');
      }

      // Process with AI
      const transactions = await this.processWithAI(rawData);
      
      if (transactions.length === 0) {
        throw new Error('Nenhuma transação identificada no arquivo');
      }

      // Calculate summary
      const summary = {
        totalIncome: transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + Math.abs(t.amount), 0),
        totalExpenses: transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Math.abs(t.amount), 0),
        categoriesFound: [...new Set(transactions.map(t => t.category))]
      };

      return {
        totalTransactions: transactions.length,
        processedTransactions: transactions,
        errors: [],
        summary
      };
    } catch (error) {
      console.error("Processing error:", error);
      return {
        totalTransactions: 0,
        processedTransactions: [],
        errors: [error instanceof Error ? error.message : 'Erro desconhecido'],
        summary: {
          totalIncome: 0,
          totalExpenses: 0,
          categoriesFound: []
        }
      };
    }
  }
}

export const bankStatementProcessor = new BankStatementProcessor();