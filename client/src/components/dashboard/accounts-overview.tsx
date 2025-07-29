import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Building, CreditCard, Wallet, TrendingUp, Plus, File } from "lucide-react";
import { Link } from "wouter";
import AccountForm from "@/components/forms/account-form";
import TransactionForm from "@/components/forms/transaction-form";
import InvoiceForm from "@/components/forms/invoice-form";
import type { Account } from "@shared/schema";

export default function AccountsOverview() {
  const [isAccountDialogOpen, setIsAccountDialogOpen] = useState(false);
  const [isTransactionDialogOpen, setIsTransactionDialogOpen] = useState(false);
  const [isInvoiceDialogOpen, setIsInvoiceDialogOpen] = useState(false);

  const { data: accounts, isLoading } = useQuery({
    queryKey: ["/api/accounts"],
    retry: false,
  });

  const formatCurrency = (amount: string) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(Number(amount));
  };

  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'checking':
      case 'savings':
        return <Building className="w-5 h-5 text-blue-600" />;
      case 'credit':
        return <CreditCard className="w-5 h-5 text-green-600" />;
      case 'cash':
        return <Wallet className="w-5 h-5 text-purple-600" />;
      case 'investment':
        return <TrendingUp className="w-5 h-5 text-orange-600" />;
      default:
        return <Building className="w-5 h-5 text-blue-600" />;
    }
  };

  const getAccountTypeLabel = (type: string) => {
    const labels = {
      checking: 'Conta Corrente',
      savings: 'Poupança',
      credit: 'Cartão de Crédito',
      cash: 'Dinheiro',
      investment: 'Investimento'
    };
    return labels[type as keyof typeof labels] || type;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-slate-900">Contas Bancárias</CardTitle>
            <div className="h-6 w-20 bg-slate-200 rounded animate-pulse"></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-slate-200 rounded-lg"></div>
                  <div>
                    <div className="h-4 bg-slate-200 rounded w-24 mb-1"></div>
                    <div className="h-3 bg-slate-200 rounded w-20"></div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="h-4 bg-slate-200 rounded w-20 mb-1"></div>
                  <div className="h-3 bg-slate-200 rounded w-16"></div>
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
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-slate-900">Contas Bancárias</CardTitle>
          <Dialog open={isAccountDialogOpen} onOpenChange={setIsAccountDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                <Plus className="w-4 h-4 mr-1" />
                Adicionar
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nova Conta</DialogTitle>
              </DialogHeader>
              <AccountForm onSuccess={() => setIsAccountDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {!accounts || accounts.length === 0 ? (
          <div className="text-center py-8">
            <Building className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-500 mb-2">Nenhuma conta encontrada</p>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Adicionar primeira conta
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Nova Conta</DialogTitle>
                </DialogHeader>
                <AccountForm onSuccess={() => setIsAccountDialogOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {accounts.slice(0, 3).map((account: Account) => (
                <div key={account.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      {getAccountIcon(account.type)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{account.name}</p>
                      <p className="text-xs text-slate-500">{getAccountTypeLabel(account.type)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">{formatCurrency(account.balance)}</p>
                    <p className="text-xs text-slate-500">Saldo atual</p>
                  </div>
                </div>
              ))}
            </div>

            {accounts.length > 3 && (
              <div className="mt-4 text-center">
                <Link href="/accounts">
                  <Button variant="ghost" size="sm" className="text-primary">
                    Ver todas as contas ({accounts.length - 3} mais)
                  </Button>
                </Link>
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <Dialog open={isTransactionDialogOpen} onOpenChange={setIsTransactionDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="secondary" size="sm" className="flex items-center justify-center">
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Transação
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Nova Transação</DialogTitle>
                  </DialogHeader>
                  <TransactionForm onSuccess={() => setIsTransactionDialogOpen(false)} />
                </DialogContent>
              </Dialog>

              <Dialog open={isInvoiceDialogOpen} onOpenChange={setIsInvoiceDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="flex items-center justify-center">
                    <File className="w-4 h-4 mr-2" />
                    Nova Fatura
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Nova Fatura</DialogTitle>
                  </DialogHeader>
                  <InvoiceForm onSuccess={() => setIsInvoiceDialogOpen(false)} />
                </DialogContent>
              </Dialog>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
