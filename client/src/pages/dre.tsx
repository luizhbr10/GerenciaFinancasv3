import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { TrendingUp, TrendingDown, DollarSign, Calendar as CalendarIcon, FileText, Download, PieChart } from "lucide-react";
import { format, subDays, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";
import { ptBR } from "date-fns/locale";

interface DREData {
  receitas: {
    receitaBruta: number;
    receitaLiquida: number;
    outrasReceitas: number;
  };
  custos: {
    custoProdutos: number;
    custoServicos: number;
  };
  despesas: {
    despesasOperacionais: number;
    despesasAdministrativas: number;
    despesasComerciais: number;
    despesasFinanceiras: number;
    outrosDespesas: number;
  };
  resultados: {
    receitaBruta: number;
    receitaLiquida: number;
    lucroOperacional: number;
    lucroLiquido: number;
  };
  detalhamento: {
    receitasPorCategoria: Array<{ categoria: string; valor: number; cor: string }>;
    despesasPorCategoria: Array<{ categoria: string; valor: number; cor: string }>;
  };
}

export default function DRE() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [dateRange, setDateRange] = useState<"thisMonth" | "thisYear" | "custom">("thisMonth");
  const [startDate, setStartDate] = useState(startOfMonth(new Date()));
  const [endDate, setEndDate] = useState(endOfMonth(new Date()));

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Update date range when selection changes
  useEffect(() => {
    const now = new Date();
    switch (dateRange) {
      case "thisMonth":
        setStartDate(startOfMonth(now));
        setEndDate(endOfMonth(now));
        break;
      case "thisYear":
        setStartDate(startOfYear(now));
        setEndDate(endOfYear(now));
        break;
      // custom dates are set manually
    }
  }, [dateRange]);

  const { data: dreData, isLoading: dreLoading } = useQuery({
    queryKey: ["/api/dre", { 
      startDate: startDate.toISOString(), 
      endDate: endDate.toISOString() 
    }],
    retry: false,
    enabled: isAuthenticated,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const formatPercentage = (value: number, total: number) => {
    if (total === 0) return "0%";
    return `${((value / total) * 100).toFixed(1)}%`;
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const data: DREData | undefined = dreData as DREData;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">DRE - Demonstração do Resultado do Exercício</h1>
          <p className="text-slate-600">Análise completa da performance financeira da empresa</p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={dateRange} onValueChange={(value: any) => setDateRange(value)}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="thisMonth">Este mês</SelectItem>
              <SelectItem value="thisYear">Este ano</SelectItem>
              <SelectItem value="custom">Período personalizado</SelectItem>
            </SelectContent>
          </Select>
          
          {dateRange === "custom" && (
            <>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline">
                    <CalendarIcon className="w-4 h-4 mr-2" />
                    {format(startDate, "dd/MM/yyyy")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={(date) => date && setStartDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline">
                    <CalendarIcon className="w-4 h-4 mr-2" />
                    {format(endDate, "dd/MM/yyyy")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={(date) => date && setEndDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </>
          )}
          
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar PDF
          </Button>
        </div>
      </div>

      {dreLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          {/* Period Info */}
          <Card>
            <CardHeader>
              <CardTitle>Período da Análise</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg">
                <strong>De:</strong> {format(startDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })} 
                {" - "}
                <strong>Até:</strong> {format(endDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </p>
            </CardContent>
          </Card>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-slate-600">Receita Bruta</CardTitle>
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(data?.receitas.receitaBruta || 0)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-slate-600">Receita Líquida</CardTitle>
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(data?.receitas.receitaLiquida || 0)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-slate-600">Lucro Operacional</CardTitle>
                  <DollarSign className={`w-5 h-5 ${(data?.resultados.lucroOperacional || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${(data?.resultados.lucroOperacional || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(data?.resultados.lucroOperacional || 0)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-slate-600">Lucro Líquido</CardTitle>
                  <DollarSign className={`w-5 h-5 ${(data?.resultados.lucroLiquido || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${(data?.resultados.lucroLiquido || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(data?.resultados.lucroLiquido || 0)}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* DRE Statement */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Demonstração do Resultado do Exercício
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Receitas */}
              <div>
                <div className="flex justify-between items-center py-2 bg-green-50 px-4 rounded-lg">
                  <h3 className="font-semibold text-green-800">RECEITAS</h3>
                  <span className="font-bold text-green-800">{formatCurrency(data?.receitas.receitaBruta || 0)}</span>
                </div>
                <div className="ml-4 space-y-2 mt-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Receita Bruta</span>
                    <span>{formatCurrency(data?.receitas.receitaBruta || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">(-) Deduções da Receita</span>
                    <span>{formatCurrency(0)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Receita Líquida</span>
                    <span>{formatCurrency(data?.receitas.receitaLiquida || 0)}</span>
                  </div>
                </div>
              </div>

              {/* Custos */}
              <div>
                <div className="flex justify-between items-center py-2 bg-orange-50 px-4 rounded-lg">
                  <h3 className="font-semibold text-orange-800">CUSTOS</h3>
                  <span className="font-bold text-orange-800">
                    {formatCurrency((data?.custos.custoProdutos || 0) + (data?.custos.custoServicos || 0))}
                  </span>
                </div>
                <div className="ml-4 space-y-2 mt-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600">(-) Custo dos Produtos</span>
                    <span>{formatCurrency(data?.custos.custoProdutos || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">(-) Custo dos Serviços</span>
                    <span>{formatCurrency(data?.custos.custoServicos || 0)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Lucro Bruto</span>
                    <span>{formatCurrency((data?.receitas.receitaLiquida || 0) - ((data?.custos.custoProdutos || 0) + (data?.custos.custoServicos || 0)))}</span>
                  </div>
                </div>
              </div>

              {/* Despesas */}
              <div>
                <div className="flex justify-between items-center py-2 bg-red-50 px-4 rounded-lg">
                  <h3 className="font-semibold text-red-800">DESPESAS OPERACIONAIS</h3>
                  <span className="font-bold text-red-800">
                    {formatCurrency(
                      (data?.despesas.despesasOperacionais || 0) + 
                      (data?.despesas.despesasAdministrativas || 0) + 
                      (data?.despesas.despesasComerciais || 0) + 
                      (data?.despesas.despesasFinanceiras || 0) + 
                      (data?.despesas.outrosDespesas || 0)
                    )}
                  </span>
                </div>
                <div className="ml-4 space-y-2 mt-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600">(-) Despesas Administrativas</span>
                    <span>{formatCurrency(data?.despesas.despesasAdministrativas || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">(-) Despesas Comerciais</span>
                    <span>{formatCurrency(data?.despesas.despesasComerciais || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">(-) Despesas Financeiras</span>
                    <span>{formatCurrency(data?.despesas.despesasFinanceiras || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">(-) Outras Despesas Operacionais</span>
                    <span>{formatCurrency(data?.despesas.despesasOperacionais || 0)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Lucro Operacional</span>
                    <span className={(data?.resultados.lucroOperacional || 0) >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {formatCurrency(data?.resultados.lucroOperacional || 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Resultado Final */}
              <div className="bg-slate-100 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-slate-800">RESULTADO LÍQUIDO DO EXERCÍCIO</h3>
                  <span className={`text-xl font-bold ${(data?.resultados.lucroLiquido || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(data?.resultados.lucroLiquido || 0)}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2">
                  Margem Líquida: {formatPercentage(data?.resultados.lucroLiquido || 0, data?.receitas.receitaBruta || 0)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Detailed Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue by Category */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="w-5 h-5 mr-2" />
                  Receitas por Categoria
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data?.detalhamento.receitasPorCategoria.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-slate-500">Nenhuma receita no período selecionado</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {data?.detalhamento.receitasPorCategoria
                      .sort((a, b) => b.valor - a.valor)
                      .map((item) => {
                        const percentage = (item.valor / (data?.receitas.receitaBruta || 1)) * 100;
                        return (
                          <div key={item.categoria} className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div 
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: item.cor }}
                              ></div>
                              <span className="text-sm font-medium text-slate-700">
                                {item.categoria}
                              </span>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold text-slate-900">
                                {formatCurrency(item.valor)}
                              </p>
                              <p className="text-xs text-slate-500">
                                {percentage.toFixed(1)}%
                              </p>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Expenses by Category */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="w-5 h-5 mr-2" />
                  Despesas por Categoria
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data?.detalhamento.despesasPorCategoria.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-slate-500">Nenhuma despesa no período selecionado</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {data?.detalhamento.despesasPorCategoria
                      .sort((a, b) => b.valor - a.valor)
                      .map((item) => {
                        const totalDespesas = (data?.despesas.despesasOperacionais || 0) + 
                                            (data?.despesas.despesasAdministrativas || 0) + 
                                            (data?.despesas.despesasComerciais || 0) + 
                                            (data?.despesas.despesasFinanceiras || 0) + 
                                            (data?.despesas.outrosDespesas || 0) +
                                            (data?.custos.custoProdutos || 0) +
                                            (data?.custos.custoServicos || 0);
                        const percentage = (item.valor / (totalDespesas || 1)) * 100;
                        return (
                          <div key={item.categoria} className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div 
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: item.cor }}
                              ></div>
                              <span className="text-sm font-medium text-slate-700">
                                {item.categoria}
                              </span>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold text-slate-900">
                                {formatCurrency(item.valor)}
                              </p>
                              <p className="text-xs text-slate-500">
                                {percentage.toFixed(1)}%
                              </p>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}