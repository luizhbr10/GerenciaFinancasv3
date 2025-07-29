import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import FinancialSummaryCards from "@/components/dashboard/financial-summary-cards";
import CashFlowChart from "@/components/dashboard/cash-flow-chart";
import RecentTransactions from "@/components/dashboard/recent-transactions";
import AccountsOverview from "@/components/dashboard/accounts-overview";
import ExpensesByCategory from "@/components/dashboard/expenses-by-category";
import PendingInvoices from "@/components/dashboard/pending-invoices";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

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

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600">Visão geral das suas finanças</p>
      </div>

      <FinancialSummaryCards />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <CashFlowChart />
        </div>
        <div>
          <ExpensesByCategory />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <RecentTransactions />
        <AccountsOverview />
      </div>

      <PendingInvoices />
    </div>
  );
}
