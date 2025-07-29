import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { subDays, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { TransactionWithDetails } from "@shared/schema";

export default function CashFlowChart() {
  const [period, setPeriod] = useState<"30" | "90" | "365">("30");

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["/api/transactions", { limit: 1000 }],
    retry: false,
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Process transactions into daily cash flow data
  const processTransactions = (transactions: TransactionWithDetails[], days: number) => {
    const endDate = new Date();
    const startDate = subDays(endDate, days - 1);
    
    // Create array of dates
    const dateArray = [];
    for (let i = 0; i < days; i++) {
      dateArray.push(subDays(endDate, days - 1 - i));
    }

    // Group transactions by date
    const dailyData = dateArray.map(date => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayTransactions = transactions?.filter(t => 
        format(new Date(t.date), 'yyyy-MM-dd') === dateStr
      ) || [];

      const income = dayTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0);
      
      const expenses = dayTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      return {
        date: format(date, days <= 30 ? 'dd/MM' : 'MMM', { locale: ptBR }),
        fullDate: date,
        income,
        expenses,
        netFlow: income - expenses
      };
    });

    return dailyData;
  };

  const chartData = processTransactions(transactions || [], Number(period));

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-slate-900">Fluxo de Caixa</CardTitle>
            <div className="flex space-x-2">
              <div className="h-8 w-16 bg-slate-200 rounded animate-pulse"></div>
              <div className="h-8 w-16 bg-slate-200 rounded animate-pulse"></div>
              <div className="h-8 w-16 bg-slate-200 rounded animate-pulse"></div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80 bg-slate-100 rounded-lg animate-pulse"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-900">Fluxo de Caixa</CardTitle>
          <div className="flex space-x-2">
            <Button
              variant={period === "30" ? "default" : "outline"}
              size="sm"
              onClick={() => setPeriod("30")}
            >
              30 dias
            </Button>
            <Button
              variant={period === "90" ? "default" : "outline"}
              size="sm"
              onClick={() => setPeriod("90")}
            >
              90 dias
            </Button>
            <Button
              variant={period === "365" ? "default" : "outline"}
              size="sm"
              onClick={() => setPeriod("365")}
            >
              1 ano
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatCurrency}
              />
              <Tooltip 
                formatter={(value: number, name: string) => [
                  formatCurrency(value),
                  name === 'income' ? 'Receitas' : 
                  name === 'expenses' ? 'Despesas' : 'Fluxo Líquido'
                ]}
                labelFormatter={(label) => `Data: ${label}`}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Area
                type="monotone"
                dataKey="income"
                stackId="1"
                stroke="hsl(142, 76%, 36%)"
                fill="hsl(142, 76%, 36%)"
                fillOpacity={0.6}
              />
              <Area
                type="monotone"
                dataKey="expenses"
                stackId="2"
                stroke="hsl(0, 84%, 60%)"
                fill="hsl(0, 84%, 60%)"
                fillOpacity={0.6}
              />
              <Line
                type="monotone"
                dataKey="netFlow"
                stroke="hsl(207, 90%, 54%)"
                strokeWidth={3}
                dot={{ fill: "hsl(207, 90%, 54%)", strokeWidth: 2, r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
