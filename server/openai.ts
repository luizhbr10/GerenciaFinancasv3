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

export async function generateFinancialAnalysis(data: FinancialTipRequest): Promise<{
  financialHealth: {
    score: number;
    status: 'excellent' | 'good' | 'fair' | 'poor';
    description: string;
  };
  insights: Array<{
    title: string;
    description: string;
    type: 'opportunity' | 'warning' | 'tip' | 'goal';
    priority: 'high' | 'medium' | 'low';
    actionable: boolean;
    category: string;
  }>;
  trends: {
    revenue: { direction: 'up' | 'down' | 'stable'; percentage: number; };
    expenses: { direction: 'up' | 'down' | 'stable'; percentage: number; };
    profit: { direction: 'up' | 'down' | 'stable'; percentage: number; };
  };
  recommendations: string[];
  generated_at: string;
}> {
  try {
    const prompt = `
Você é um analista financeiro especializado em empresas brasileiras. Analise os dados financeiros e forneça uma análise completa e profissional.

Dados financeiros:
- Saldo total: R$ ${data.totalBalance.toFixed(2)}
- Receita mensal: R$ ${data.monthlyRevenue.toFixed(2)}
- Gastos mensais: R$ ${data.monthlyExpenses.toFixed(2)}
- Principais categorias de gastos: ${data.topExpenseCategories.map(cat => `${cat.category}: R$ ${cat.amount.toFixed(2)}`).join(', ')}
- Transações recentes: ${data.recentTransactions.slice(0, 10).map(t => `${t.type === 'income' ? 'Receita' : 'Gasto'}: R$ ${Math.abs(t.amount).toFixed(2)} - ${t.category}`).join('; ')}

Forneça uma análise completa em JSON com:
1. "financialHealth": 
   - "score": número de 0-100 baseado na saúde financeira
   - "status": "excellent", "good", "fair" ou "poor"
   - "description": descrição da situação atual (máximo 200 caracteres)
2. "insights": array de até 5 insights com:
   - "title": título do insight
   - "description": descrição detalhada
   - "type": "opportunity", "warning", "tip" ou "goal"
   - "priority": "high", "medium" ou "low"
   - "actionable": boolean se é acionável
   - "category": categoria (ex: "Fluxo de Caixa", "Gastos", etc)
3. "trends": tendências estimadas baseadas nos dados:
   - "revenue": {"direction": "up"/"down"/"stable", "percentage": número}
   - "expenses": {"direction": "up"/"down"/"stable", "percentage": número}  
   - "profit": {"direction": "up"/"down"/"stable", "percentage": número}
4. "recommendations": array de até 5 recomendações estratégicas específicas
5. "generated_at": timestamp atual

Use linguagem brasileira profissional. Baseie-se nos dados reais fornecidos.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Você é um analista financeiro experiente. Responda apenas em JSON válido conforme solicitado."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 2000,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      financialHealth: result.financialHealth || {
        score: 50,
        status: 'fair',
        description: "Análise em progresso com base nos dados disponíveis."
      },
      insights: result.insights || [],
      trends: result.trends || {
        revenue: { direction: 'stable', percentage: 0 },
        expenses: { direction: 'stable', percentage: 0 },
        profit: { direction: 'stable', percentage: 0 }
      },
      recommendations: result.recommendations || [
        "Continue monitorando suas métricas financeiras regularmente.",
        "Considere diversificar suas fontes de receita.",
        "Mantenha um controle rigoroso dos gastos mensais."
      ],
      generated_at: new Date().toISOString()
    };
  } catch (error) {
    console.error("Error generating AI analysis:", error);
    // Fallback response
    return {
      financialHealth: {
        score: 50,
        status: 'fair',
        description: "Análise temporariamente indisponível. Seus dados estão sendo processados."
      },
      insights: [
        {
          title: "Monitoramento Contínuo",
          description: "Continue acompanhando seus dados financeiros para obter insights mais precisos.",
          type: 'tip',
          priority: 'medium',
          actionable: true,
          category: "Gestão Geral"
        }
      ],
      trends: {
        revenue: { direction: 'stable', percentage: 0 },
        expenses: { direction: 'stable', percentage: 0 },
        profit: { direction: 'stable', percentage: 0 }
      },
      recommendations: [
        "Mantenha registros financeiros atualizados.",
        "Revise suas categorias de gastos mensalmente.",
        "Estabeleça metas financeiras claras."
      ],
      generated_at: new Date().toISOString()
    };
  }
}