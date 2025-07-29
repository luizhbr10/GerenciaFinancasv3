import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { startOfMonth, endOfMonth } from "date-fns";
import type { TransactionWithDetails } from "@shared/schema";

export default function ExpensesByCategory() {
  const currentMonth = new Date();
  const startDate = startOfMonth(currentMonth);
  const endDate = endOfMonth(currentMonth);

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["/api/transactions", { 
      startDate: startDate.toISOString(), 
      endDate: endDate.toISOString() 
    }],
    retry: false,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  // Process expenses by category
  const expensesByCategory = transactions?.reduce((acc: any, transaction: TransactionWithDetails) => {
    if (transaction.type === 'expense' && transaction.category) {
      const categoryName = transaction.category.name;
      const amount = Number(transaction.amount);
      const color = transaction.category.color;
      
      if (!acc[categoryName]) {
        acc[categoryName] = { amount: 0, color };
      }
      acc[categoryName].amount += amount;
    }
    return acc;
  }, {}) || {};

  const totalExpenses = Object.values(expensesByCategory).reduce((sum: number, cat: any) => sum + cat.amount, 0);

  const categoriesArray = Object.entries(expensesByCategory)
    .map(([name, data]: [string, any]) => ({
      name,
      amount: data.amount,
      color: data.color,
      percentage: totalExpenses > 0 ? (data.amount / totalExpenses) * 100 : 0
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5); // Show top 5 categories

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-900">Despesas por Categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center justify-between animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-slate-200 rounded-full"></div>
                  <div className="h-4 bg-slate-200 rounded w-20"></div>
                </div>
                <div className="text-right">
                  <div className="h-4 bg-slate-200 rounded w-16 mb-1"></div>
                  <div className="h-3 bg-slate-200 rounded w-8"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-slate-900">Despesas por Categoria</CardTitle>
      </CardHeader>
      <CardContent>
        {categoriesArray.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-500 mb-2">Nenhuma despesa neste mês</p>
            <Link href="/transactions">
              <Button variant="outline" size="sm">
                Adicionar primeira despesa
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {categoriesArray.map((category) => (
                <div key={category.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: category.color }}
                    ></div>
                    <span className="text-sm font-medium text-slate-700">{category.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">
                      {formatCurrency(category.amount)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {category.percentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link href="/reports">
              <Button 
                variant="outline" 
                className="w-full mt-6 text-primary border-primary hover:bg-primary hover:text-white"
              >
                Ver Relatório Completo
              </Button>
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  );
}
