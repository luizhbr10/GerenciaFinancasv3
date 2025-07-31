import OpenAI from "openai";
import type { InsertTransaction, InsertCategory } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

interface TransactionAnalysis {
  category: string;
  type: 'income' | 'expense';
  confidence: number;
  reasoning: string;
}

interface CategoryMapping {
  [key: string]: string; // category name -> category id
}

export async function analyzeTransactionsWithAI(
  transactions: Array<{ description: string; amount: number; date: string }>,
  existingCategories: CategoryMapping
): Promise<{
  analyzedTransactions: Array<TransactionAnalysis>;
  suggestedNewCategories: Array<{ name: string; type: 'income' | 'expense' }>;
}> {
  try {
    const existingCategoryNames = Object.keys(existingCategories);
    
    const prompt = `
Você é um especialista em categorização financeira para empresas brasileiras. 
Analise as seguintes transações bancárias e determine:

1. A categoria mais apropriada para cada transação
2. Se é receita (income) ou despesa (expense)
3. Nível de confiança (0-1)
4. Justificativa da categorização

CATEGORIAS EXISTENTES: ${existingCategoryNames.join(', ')}

Se uma transação não se encaixar bem em nenhuma categoria existente, sugira uma nova categoria.

TRANSAÇÕES:
${transactions.map((t, i) => `${i + 1}. ${t.description} - R$ ${t.amount} - ${t.date}`).join('\n')}

Responda em JSON no formato:
{
  "results": [
    {
      "category": "nome_da_categoria",
      "type": "income" ou "expense",
      "confidence": 0.95,
      "reasoning": "explicação_breve"
    }
  ],
  "newCategories": [
    {
      "name": "nome_nova_categoria",
      "type": "income" ou "expense"
    }
  ]
}

REGRAS:
- Use categorias existentes quando possível
- Para PIX: analise o destinatário/remetente para determinar a categoria
- Valores positivos geralmente são receitas, valores negativos são despesas
- Seja consistente com a categorização
- Nomes de categorias devem ser claros e em português
`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      analyzedTransactions: result.results || [],
      suggestedNewCategories: result.newCategories || []
    };
  } catch (error) {
    console.error("Error analyzing transactions with AI:", error);
    
    // Fallback: basic categorization without AI
    const basicAnalysis = transactions.map(t => ({
      category: t.amount > 0 ? "Receitas Diversas" : "Despesas Diversas",
      type: t.amount > 0 ? 'income' as const : 'expense' as const,
      confidence: 0.5,
      reasoning: "Categorização básica por valor"
    }));

    return {
      analyzedTransactions: basicAnalysis,
      suggestedNewCategories: [
        { name: "Receitas Diversas", type: "income" },
        { name: "Despesas Diversas", type: "expense" }
      ]
    };
  }
}

export async function createCategoriesIfNeeded(
  storage: any,
  userId: string,
  suggestedCategories: Array<{ name: string; type: 'income' | 'expense' }>,
  existingCategories: CategoryMapping
): Promise<CategoryMapping> {
  const updatedCategories = { ...existingCategories };

  for (const suggestedCategory of suggestedCategories) {
    // Check if category already exists (case insensitive)
    const existingName = Object.keys(updatedCategories).find(
      name => name.toLowerCase() === suggestedCategory.name.toLowerCase()
    );

    if (!existingName) {
      try {
        const newCategory = await storage.createCategory({
          userId,
          name: suggestedCategory.name,
          type: suggestedCategory.type,
          color: getRandomCategoryColor()
        });
        
        updatedCategories[newCategory.name] = newCategory.id;
        console.log(`Created new category: ${newCategory.name}`);
      } catch (error) {
        console.error(`Error creating category ${suggestedCategory.name}:`, error);
      }
    }
  }

  return updatedCategories;
}

function getRandomCategoryColor(): string {
  const colors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B', 
    '#8B5CF6', '#06B6D4', '#F97316', '#84CC16',
    '#EC4899', '#6366F1', '#14B8A6', '#F43F5E'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}