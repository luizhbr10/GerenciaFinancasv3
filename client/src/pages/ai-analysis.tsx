import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, TrendingUp, AlertTriangle, PiggyBank, Target, RefreshCw, BarChart3 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { motion } from "framer-motion";

interface AIInsight {
  title: string;
  description: string;
  type: 'opportunity' | 'warning' | 'tip' | 'goal';
  priority: 'high' | 'medium' | 'low';
  actionable: boolean;
  category: string;
}

interface AIAnalysisData {
  financialHealth: {
    score: number;
    status: 'excellent' | 'good' | 'fair' | 'poor';
    description: string;
  };
  insights: AIInsight[];
  trends: {
    revenue: { direction: 'up' | 'down' | 'stable'; percentage: number; };
    expenses: { direction: 'up' | 'down' | 'stable'; percentage: number; };
    profit: { direction: 'up' | 'down' | 'stable'; percentage: number; };
  };
  recommendations: string[];
  generated_at: string;
}

const PriorityIcon = ({ priority }: { priority: AIInsight['priority'] }) => {
  const configs = {
    high: { icon: AlertTriangle, color: "text-red-600 bg-red-100" },
    medium: { icon: TrendingUp, color: "text-yellow-600 bg-yellow-100" },
    low: { icon: Brain, color: "text-blue-600 bg-blue-100" }
  };
  
  const { icon: Icon, color } = configs[priority];
  
  return (
    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
      <Icon className="w-4 h-4" />
    </div>
  );
};

const TypeIcon = ({ type }: { type: AIInsight['type'] }) => {
  const icons = {
    opportunity: <TrendingUp className="w-4 h-4" />,
    warning: <AlertTriangle className="w-4 h-4" />,
    tip: <Brain className="w-4 h-4" />,
    goal: <Target className="w-4 h-4" />
  };
  
  return icons[type];
};

export default function AIAnalysis() {
  const queryClient = useQueryClient();

  // Fetch AI analysis data
  const { data: analysisData, isLoading, error } = useQuery<AIAnalysisData>({
    queryKey: ['/api/ai-analysis'],
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Generate new analysis mutation
  const generateAnalysisMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai-analysis/generate");
      return response.json();
    },
    onSuccess: (newData) => {
      queryClient.setQueryData(['/api/ai-analysis'], newData);
    },
  });

  const getHealthColor = (status: string) => {
    const colors = {
      excellent: "text-green-600 bg-green-100 border-green-200",
      good: "text-blue-600 bg-blue-100 border-blue-200",
      fair: "text-yellow-600 bg-yellow-100 border-yellow-200",
      poor: "text-red-600 bg-red-100 border-red-200"
    };
    return colors[status as keyof typeof colors] || colors.fair;
  };

  const getTrendIcon = (direction: string, percentage: number) => {
    if (direction === 'up') return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (direction === 'down') return <TrendingUp className="w-4 h-4 text-red-600 rotate-180" />;
    return <BarChart3 className="w-4 h-4 text-gray-600" />;
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <RefreshCw className="w-12 h-12 animate-spin mx-auto text-blue-600 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Analisando seus dados...</h3>
          <p className="text-gray-600">A IA está processando suas informações financeiras</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-6 text-center">
            <AlertTriangle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-900 mb-2">Erro na Análise</h3>
            <p className="text-red-700 mb-4">Não foi possível gerar a análise dos dados financeiros.</p>
            <Button 
              onClick={() => generateAnalysisMutation.mutate()}
              disabled={generateAnalysisMutation.isPending}
            >
              Tentar Novamente
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Análise Inteligente</h1>
          <p className="text-gray-600">Insights e recomendações baseados em IA para otimizar suas finanças</p>
        </div>
        <Button
          onClick={() => generateAnalysisMutation.mutate()}
          disabled={generateAnalysisMutation.isPending}
          className="flex items-center space-x-2"
        >
          <RefreshCw className={`w-4 h-4 ${generateAnalysisMutation.isPending ? 'animate-spin' : ''}`} />
          <span>Atualizar Análise</span>
        </Button>
      </div>

      {analysisData && (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
            <TabsTrigger value="trends">Tendências</TabsTrigger>
            <TabsTrigger value="recommendations">Recomendações</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Financial Health Score */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Brain className="w-5 h-5" />
                  <span>Saúde Financeira</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="text-4xl font-bold text-gray-900">
                      {analysisData.financialHealth.score}/100
                    </div>
                    <Badge className={getHealthColor(analysisData.financialHealth.status)}>
                      {analysisData.financialHealth.status === 'excellent' && 'Excelente'}
                      {analysisData.financialHealth.status === 'good' && 'Boa'}
                      {analysisData.financialHealth.status === 'fair' && 'Regular'}
                      {analysisData.financialHealth.status === 'poor' && 'Ruim'}
                    </Badge>
                  </div>
                </div>
                <p className="text-gray-700">{analysisData.financialHealth.description}</p>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Receitas</p>
                      <div className="flex items-center space-x-2">
                        {getTrendIcon(analysisData.trends.revenue.direction, analysisData.trends.revenue.percentage)}
                        <span className="text-lg font-semibold">
                          {analysisData.trends.revenue.percentage > 0 ? '+' : ''}{analysisData.trends.revenue.percentage}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Gastos</p>
                      <div className="flex items-center space-x-2">
                        {getTrendIcon(analysisData.trends.expenses.direction, analysisData.trends.expenses.percentage)}
                        <span className="text-lg font-semibold">
                          {analysisData.trends.expenses.percentage > 0 ? '+' : ''}{analysisData.trends.expenses.percentage}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Lucro</p>
                      <div className="flex items-center space-x-2">
                        {getTrendIcon(analysisData.trends.profit.direction, analysisData.trends.profit.percentage)}
                        <span className="text-lg font-semibold">
                          {analysisData.trends.profit.percentage > 0 ? '+' : ''}{analysisData.trends.profit.percentage}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-4">
            {analysisData.insights.map((insight, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <PriorityIcon priority={insight.priority} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{insight.title}</h3>
                          <div className="flex items-center space-x-2">
                            <TypeIcon type={insight.type} />
                            <Badge variant="outline" className="text-xs">
                              {insight.category}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-gray-700 mb-3">{insight.description}</p>
                        {insight.actionable && (
                          <Badge className="bg-green-100 text-green-800">
                            Ação Recomendada
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Análise de Tendências</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      <span className="font-medium">Receitas</span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-green-600">
                        {analysisData.trends.revenue.percentage > 0 ? '+' : ''}{analysisData.trends.revenue.percentage}%
                      </div>
                      <div className="text-sm text-gray-600">vs. período anterior</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <TrendingUp className="w-5 h-5 text-red-600 rotate-180" />
                      <span className="font-medium">Gastos</span>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-red-600">
                        {analysisData.trends.expenses.percentage > 0 ? '+' : ''}{analysisData.trends.expenses.percentage}%
                      </div>
                      <div className="text-sm text-gray-600">vs. período anterior</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <PiggyBank className="w-5 h-5 text-blue-600" />
                      <span className="font-medium">Lucro Líquido</span>
                    </div>
                    <div className="text-right">
                      <div className={`font-semibold ${analysisData.trends.profit.percentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {analysisData.trends.profit.percentage > 0 ? '+' : ''}{analysisData.trends.profit.percentage}%
                      </div>
                      <div className="text-sm text-gray-600">vs. período anterior</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recomendações Estratégicas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysisData.recommendations.map((recommendation, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg border border-blue-200"
                    >
                      <Target className="w-5 h-5 text-blue-600 mt-0.5" />
                      <p className="text-gray-800">{recommendation}</p>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {analysisData && (
        <div className="text-center text-sm text-gray-500">
          Última análise: {new Date(analysisData.generated_at).toLocaleString('pt-BR')}
        </div>
      )}
    </div>
  );
}