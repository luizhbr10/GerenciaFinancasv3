import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface FinancialTipRequest {
  userId: string;
  totalBalance: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  recentTransactions: Array<{
    type: 'income' | 'expense';
    amount: number;
    category: string;
    description: string;
    date: string;
  }>;
  topExpenseCategories: Array<{
    category: string;
    amount: number;
    percentage: number;
  }>;
}

export async function generateFinancialTip(data: FinancialTipRequest): Promise<{
  tip: string;
  characterMood: 'happy' | 'concerned' | 'excited' | 'thoughtful';
  priority: 'low' | 'medium' | 'high';
  category: 'saving' | 'budgeting' | 'investment' | 'spending' | 'general';
}> {
  try {
    const prompt = `
Você é Fina, um assistente financeiro brasileiro amigável e experiente. Analise os dados financeiros do usuário e forneça uma dica útil e personalizada.

Dados financeiros:
- Saldo total: R$ ${data.totalBalance.toFixed(2)}
- Receita mensal: R$ ${data.monthlyRevenue.toFixed(2)}
- Gastos mensais: R$ ${data.monthlyExpenses.toFixed(2)}
- Principais categorias de gastos: ${data.topExpenseCategories.map(cat => `${cat.category}: R$ ${cat.amount.toFixed(2)} (${cat.percentage.toFixed(1)}%)`).join(', ')}
- Transações recentes: ${data.recentTransactions.slice(0, 5).map(t => `${t.type === 'income' ? 'Receita' : 'Gasto'}: R$ ${Math.abs(t.amount).toFixed(2)} em ${t.category} - ${t.description}`).join('; ')}

Forneça uma resposta em JSON com:
1. "tip": Uma dica financeira útil, personalizada e amigável (máximo 150 caracteres)
2. "characterMood": "happy", "concerned", "excited" ou "thoughtful" baseado na situação financeira
3. "priority": "low", "medium" ou "high" baseado na urgência da dica
4. "category": "saving", "budgeting", "investment", "spending" ou "general"

Seja positivo, use linguagem brasileira, e foque em ações práticas que o usuário pode tomar.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Você é Fina, um assistente financeiro brasileiro. Responda apenas em JSON válido conforme solicitado."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 300,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      tip: result.tip || "Continue acompanhando suas finanças para ter mais controle dos seus gastos!",
      characterMood: result.characterMood || 'thoughtful',
      priority: result.priority || 'medium',
      category: result.category || 'general'
    };
  } catch (error) {
    console.error("Error generating AI tip:", error);
    // Fallback tip
    return {
      tip: "Olá! Que tal revisar seus gastos desta semana para identificar oportunidades de economia?",
      characterMood: 'thoughtful',
      priority: 'medium',
      category: 'general'
    };
  }
}

export async function generateContextualTip(context: string, userData: Partial<FinancialTipRequest>): Promise<string> {
  try {
    const prompt = `
Você é Fina, assistente financeiro brasileiro. O usuário está em: ${context}

Dados disponíveis: ${JSON.stringify(userData)}

Forneça uma dica rápida e relevante para esta tela (máximo 100 caracteres), em tom amigável e brasileiro.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system", 
          content: "Responda apenas com a dica, sem formatação extra."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 100,
    });

    return response.choices[0].message.content?.trim() || "Ótima escolha explorar esta área das suas finanças!";
  } catch (error) {
    console.error("Error generating contextual tip:", error);
    return "Continue explorando para melhorar sua saúde financeira!";
  }
}