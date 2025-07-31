import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, TrendingUp, TrendingDown, File } from "lucide-react";
import type { DashboardData } from "@shared/schema";

interface FinancialSummaryCardsProps {
  dateFilter: string;
}

export default function FinancialSummaryCards({ dateFilter }: FinancialSummaryCardsProps) {
  // Calculate date range based on filter
  const getDateRange = (filter: string) => {
    const now = new Date();
    let startDate, endDate;

    switch (filter) {
      case "lastMonth":
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        endDate = new Date(now.getFullYear(), now.getMonth(), 0);
        break;
      case "last3Months":
        startDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
        endDate = now;
        break;
      case "thisYear":
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = now;
        break;
      case "lastYear":
        startDate = new Date(now.getFullYear() - 1, 0, 1);
        endDate = new Date(now.getFullYear() - 1, 11, 31);
        break;
      default: // thisMonth
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
    }

    return { startDate, endDate };
  };

  const { startDate, endDate } = getDateRange(dateFilter);

  const { data: dashboardData, isLoading } = useQuery<DashboardData>({
    queryKey: ["/api/dashboard", startDate.toISOString(), endDate.toISOString()],
    queryFn: async () => {
      const params = new URLSearchParams({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      });
      const response = await fetch(`/api/dashboard?${params}`);
      if (!response.ok) throw new Error('Failed to fetch dashboard data');
      return response.json();
    },
    retry: false,
  });

  const formatCurrency = (amount: string | number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(Number(amount || 0));
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-slate-200 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-slate-200 rounded w-2/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const getPeriodLabel = (filter: string) => {
    switch (filter) {
      case "lastMonth": return "do Mês Passado";
      case "last3Months": return "dos Últimos 3 Meses";
      case "thisYear": return "do Ano";
      case "lastYear": return "do Ano Passado";
      default: return "do Mês";
    }
  };

  const periodLabel = getPeriodLabel(dateFilter);

  const cards = [
    {
      title: "Saldo Total",
      value: formatCurrency(dashboardData?.totalBalance || 0),
      change: `Acumulado até hoje`,
      changeType: Number(dashboardData?.totalBalance || 0) >= 0 ? "positive" : "negative",
      icon: Wallet,
      bgColor: "bg-green-100",
      iconColor: "text-green-600"
    },
    {
      title: `Receitas ${periodLabel}`,
      value: formatCurrency(dashboardData?.monthlyRevenue || 0),
      change: `Total do período`,
      changeType: "positive",
      icon: TrendingUp,
      bgColor: "bg-blue-100",
      iconColor: "text-blue-600"
    },
    {
      title: `Despesas ${periodLabel}`,
      value: formatCurrency(dashboardData?.monthlyExpenses || 0),
      change: `Total do período`,
      changeType: "negative",
      icon: TrendingDown,
      bgColor: "bg-red-100",
      iconColor: "text-red-600"
    },
    {
      title: "Faturas Pendentes",
      value: dashboardData?.pendingInvoicesCount || 0,
      change: `${formatCurrency(dashboardData?.pendingInvoicesAmount || 0)} em aberto`,
      changeType: "neutral",
      icon: File,
      bgColor: "bg-amber-100",
      iconColor: "text-amber-600"
    }
  ];

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, index) => (
        <Card key={index} className="border border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">{card.title}</p>
                <p className="text-3xl font-bold text-slate-900">{card.value}</p>
                <p className={`text-sm mt-1 ${
                  card.changeType === 'positive' ? 'text-green-600' :
                  card.changeType === 'negative' ? 'text-red-600' :
                  'text-amber-600'
                }`}>
                  {card.changeType === 'positive' && <TrendingUp className="inline w-3 h-3 mr-1" />}
                  {card.changeType === 'negative' && <TrendingUp className="inline w-3 h-3 mr-1" />}
                  {card.change}
                </p>
              </div>
              <div className={`w-12 h-12 ${card.bgColor} rounded-lg flex items-center justify-center`}>
                <card.icon className={`${card.iconColor} text-xl w-6 h-6`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
