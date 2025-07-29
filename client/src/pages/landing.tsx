import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChartLine, Shield, Users, Zap } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <ChartLine className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">FinanceFlow</span>
          </div>
          <Button onClick={() => window.location.href = '/api/login'}>
            Entrar
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl mb-6">
              Gestão Financeira
              <span className="text-primary block">Empresarial Completa</span>
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
              Controle suas finanças empresariais com facilidade. Dashboard intuitivo, 
              relatórios detalhados e faturamento integrado em uma única plataforma.
            </p>
            <Button 
              size="lg" 
              className="text-lg px-8 py-3"
              onClick={() => window.location.href = '/api/login'}
            >
              Começar Agora
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            <Card>
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <ChartLine className="w-6 h-6 text-blue-600" />
                </div>
                <CardTitle className="text-lg">Dashboard Intuitivo</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 text-center">
                  Visualize suas finanças em tempo real com gráficos e métricas personalizáveis
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <CardTitle className="text-lg">Segurança Total</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 text-center">
                  Seus dados financeiros protegidos com criptografia de nível bancário
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-purple-600" />
                </div>
                <CardTitle className="text-lg">Multi-usuário</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 text-center">
                  Colabore com sua equipe financeira com controles de acesso granulares
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-6 h-6 text-amber-600" />
                </div>
                <CardTitle className="text-lg">Automação</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 text-center">
                  Categorização automática e relatórios gerados sem esforço manual
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Key Features */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-16">
            <h2 className="text-3xl font-bold text-center mb-12">Funcionalidades Principais</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-4">Gerenciamento Completo</h3>
                <ul className="space-y-2 text-slate-600">
                  <li>• Contas bancárias e carteiras</li>
                  <li>• Transações com categorização</li>
                  <li>• Relatórios financeiros detalhados</li>
                  <li>• Sistema de faturamento integrado</li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-4">Análises Avançadas</h3>
                <ul className="space-y-2 text-slate-600">
                  <li>• Fluxo de caixa em tempo real</li>
                  <li>• Análise de despesas por categoria</li>
                  <li>• Previsões financeiras</li>
                  <li>• Indicadores de performance</li>
                </ul>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">Pronto para começar?</h2>
            <p className="text-lg text-slate-600 mb-8">
              Experimente nossa plataforma gratuitamente e transforme a gestão financeira da sua empresa
            </p>
            <Button 
              size="lg" 
              className="text-lg px-8 py-3"
              onClick={() => window.location.href = '/api/login'}
            >
              Criar Conta Grátis
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
