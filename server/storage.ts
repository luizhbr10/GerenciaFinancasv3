import {
  users,
  accounts,
  categories,
  transactions,
  invoices,
  type User,
  type InsertUser,
  type Account,
  type InsertAccount,
  type Category,
  type InsertCategory,
  type Transaction,
  type InsertTransaction,
  type TransactionWithDetails,
  type Invoice,
  type InsertInvoice,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sum, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (internal auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Account operations
  getUserAccounts(userId: string): Promise<Account[]>;
  createAccount(account: InsertAccount): Promise<Account>;
  updateAccount(id: string, updates: Partial<InsertAccount>): Promise<Account>;
  deleteAccount(id: string): Promise<void>;
  getAccount(id: string): Promise<Account | undefined>;

  // Category operations
  getUserCategories(userId: string): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, updates: Partial<InsertCategory>): Promise<Category>;
  deleteCategory(id: string): Promise<void>;

  // Transaction operations
  getUserTransactions(userId: string, limit?: number): Promise<TransactionWithDetails[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction>;
  deleteTransaction(id: string): Promise<void>;
  getTransactionsByAccount(accountId: string): Promise<TransactionWithDetails[]>;
  getTransactionsByCategory(categoryId: string): Promise<TransactionWithDetails[]>;
  getTransactionsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<TransactionWithDetails[]>;

  // Invoice operations  
  getUserInvoices(userId: string): Promise<Invoice[]>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: string, updates: Partial<InsertInvoice>): Promise<Invoice>;
  deleteInvoice(id: string): Promise<void>;
  getInvoice(id: string): Promise<Invoice | undefined>;

  // Dashboard data
  getDashboardData(userId: string, startDate?: Date, endDate?: Date): Promise<{
    totalBalance: string;
    monthlyRevenue: string;
    monthlyExpenses: string;
    pendingInvoicesCount: number;
    pendingInvoicesAmount: string;
  }>;

  // DRE (Income Statement) data
  getDREData(userId: string, startDate: Date, endDate: Date): Promise<{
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
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  // Account operations
  async getUserAccounts(userId: string): Promise<Account[]> {
    return await db.select().from(accounts).where(and(eq(accounts.userId, userId), eq(accounts.isActive, true)));
  }

  async createAccount(account: InsertAccount): Promise<Account> {
    const [newAccount] = await db.insert(accounts).values(account).returning();
    return newAccount;
  }

  async updateAccount(id: string, updates: Partial<InsertAccount>): Promise<Account> {
    const [updatedAccount] = await db
      .update(accounts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(accounts.id, id))
      .returning();
    return updatedAccount;
  }

  async deleteAccount(id: string): Promise<void> {
    await db.update(accounts).set({ isActive: false }).where(eq(accounts.id, id));
  }

  async getAccount(id: string): Promise<Account | undefined> {
    const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
    return account;
  }

  // Category operations
  async getUserCategories(userId: string): Promise<Category[]> {
    return await db.select().from(categories).where(and(eq(categories.userId, userId), eq(categories.isActive, true)));
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  async updateCategory(id: string, updates: Partial<InsertCategory>): Promise<Category> {
    const [updatedCategory] = await db
      .update(categories)
      .set(updates)
      .where(eq(categories.id, id))
      .returning();
    return updatedCategory;
  }

  async deleteCategory(id: string): Promise<void> {
    await db.update(categories).set({ isActive: false }).where(eq(categories.id, id));
  }

  // Transaction operations
  async getUserTransactions(userId: string, limit = 50): Promise<TransactionWithDetails[]> {
    const result = await db
      .select({
        id: transactions.id,
        userId: transactions.userId,
        accountId: transactions.accountId,
        categoryId: transactions.categoryId,
        type: transactions.type,
        amount: transactions.amount,
        description: transactions.description,
        date: transactions.date,
        createdAt: transactions.createdAt,
        account: accounts,
        category: categories,
      })
      .from(transactions)
      .leftJoin(accounts, eq(transactions.accountId, accounts.id))
      .leftJoin(categories, eq(transactions.categoryId, categories.id))
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.date))
      .limit(limit);
    return result as TransactionWithDetails[];
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db.insert(transactions).values(transaction).returning();
    
    // Update account balance
    const account = await this.getAccount(transaction.accountId);
    if (account) {
      const balanceChange = transaction.type === 'income' 
        ? Number(transaction.amount) 
        : -Number(transaction.amount);
      
      await this.updateAccount(transaction.accountId, {
        balance: String(Number(account.balance) + balanceChange)
      });
    }
    
    return newTransaction;
  }

  async updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction> {
    const [updatedTransaction] = await db
      .update(transactions)
      .set(updates)
      .where(eq(transactions.id, id))
      .returning();
    return updatedTransaction;
  }

  async deleteTransaction(id: string): Promise<void> {
    await db.delete(transactions).where(eq(transactions.id, id));
  }

  async getTransactionsByAccount(accountId: string): Promise<TransactionWithDetails[]> {
    const result = await db
      .select({
        id: transactions.id,
        userId: transactions.userId,
        accountId: transactions.accountId,
        categoryId: transactions.categoryId,
        type: transactions.type,
        amount: transactions.amount,
        description: transactions.description,
        date: transactions.date,
        createdAt: transactions.createdAt,
        account: accounts,
        category: categories,
      })
      .from(transactions)
      .leftJoin(accounts, eq(transactions.accountId, accounts.id))
      .leftJoin(categories, eq(transactions.categoryId, categories.id))
      .where(eq(transactions.accountId, accountId))
      .orderBy(desc(transactions.date));
    return result as TransactionWithDetails[];
  }

  async getTransactionsByCategory(categoryId: string): Promise<TransactionWithDetails[]> {
    const result = await db
      .select({
        id: transactions.id,
        userId: transactions.userId,
        accountId: transactions.accountId,
        categoryId: transactions.categoryId,
        type: transactions.type,
        amount: transactions.amount,
        description: transactions.description,
        date: transactions.date,
        createdAt: transactions.createdAt,
        account: accounts,
        category: categories,
      })
      .from(transactions)
      .leftJoin(accounts, eq(transactions.accountId, accounts.id))
      .leftJoin(categories, eq(transactions.categoryId, categories.id))
      .where(eq(transactions.categoryId, categoryId))
      .orderBy(desc(transactions.date));
    return result as TransactionWithDetails[];
  }

  async getTransactionsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<TransactionWithDetails[]> {
    const result = await db
      .select({
        id: transactions.id,
        userId: transactions.userId,
        accountId: transactions.accountId,
        categoryId: transactions.categoryId,
        type: transactions.type,
        amount: transactions.amount,
        description: transactions.description,
        date: transactions.date,
        createdAt: transactions.createdAt,
        account: accounts,
        category: categories,
      })
      .from(transactions)
      .leftJoin(accounts, eq(transactions.accountId, accounts.id))
      .leftJoin(categories, eq(transactions.categoryId, categories.id))
      .where(
        and(
          eq(transactions.userId, userId),
          gte(transactions.date, startDate),
          lte(transactions.date, endDate)
        )
      )
      .orderBy(desc(transactions.date));
    return result as TransactionWithDetails[];
  }

  // Invoice operations
  async getUserInvoices(userId: string): Promise<Invoice[]> {
    return await db.select().from(invoices).where(eq(invoices.userId, userId)).orderBy(desc(invoices.createdAt));
  }

  async createInvoice(invoice: InsertInvoice): Promise<Invoice> {
    const [newInvoice] = await db.insert(invoices).values(invoice).returning();
    return newInvoice;
  }

  async updateInvoice(id: string, updates: Partial<InsertInvoice>): Promise<Invoice> {
    const [updatedInvoice] = await db
      .update(invoices)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(invoices.id, id))
      .returning();
    return updatedInvoice;
  }

  async deleteInvoice(id: string): Promise<void> {
    await db.delete(invoices).where(eq(invoices.id, id));
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice;
  }

  // Dashboard data
  async getDashboardData(userId: string, startDate?: Date, endDate?: Date): Promise<{
    totalBalance: string;
    monthlyRevenue: string;
    monthlyExpenses: string;
    pendingInvoicesCount: number;
    pendingInvoicesAmount: string;
  }> {
    // Calculate total balance from all transactions (income - expenses)
    const allIncomeData = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, 'income')
        )
      );

    const allExpensesData = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, 'expense')
        )
      );

    const totalIncome = Number(allIncomeData[0]?.total || 0);
    const totalExpenses = Number(allExpensesData[0]?.total || 0);
    const totalBalance = totalIncome - totalExpenses;

    // Use provided date range or default to current month
    const now = new Date();
    const periodStartDate = startDate || new Date(now.getFullYear(), now.getMonth(), 1);
    const periodEndDate = endDate || new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Get period revenue
    const revenueData = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, 'income'),
          gte(transactions.date, periodStartDate),
          lte(transactions.date, periodEndDate)
        )
      );

    // Get period expenses
    const expensesData = await db
      .select({ total: sum(transactions.amount) })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, userId),
          eq(transactions.type, 'expense'),
          gte(transactions.date, periodStartDate),
          lte(transactions.date, periodEndDate)
        )
      );

    // Get pending invoices
    const pendingInvoicesData = await db
      .select({ 
        count: sql<number>`count(*)`,
        total: sum(invoices.amount) 
      })
      .from(invoices)
      .where(
        and(
          eq(invoices.userId, userId),
          eq(invoices.status, 'pending')
        )
      );

    return {
      totalBalance: totalBalance.toString(),
      monthlyRevenue: revenueData[0]?.total || '0',
      monthlyExpenses: expensesData[0]?.total || '0',
      pendingInvoicesCount: Number(pendingInvoicesData[0]?.count) || 0,
      pendingInvoicesAmount: pendingInvoicesData[0]?.total || '0',
    };
  }

  // DRE (Income Statement) data
  async getDREData(userId: string, startDate: Date, endDate: Date): Promise<{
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
  }> {
    // Get all transactions in the date range with categories
    const transactionsData = await db
      .select({
        id: transactions.id,
        type: transactions.type,
        amount: transactions.amount,
        categoryName: categories.name,
        categoryColor: categories.color,
      })
      .from(transactions)
      .leftJoin(categories, eq(transactions.categoryId, categories.id))
      .where(
        and(
          eq(transactions.userId, userId),
          gte(transactions.date, startDate),
          lte(transactions.date, endDate)
        )
      );

    // Get paid invoices in the period (they count as revenue)
    const paidInvoicesData = await db
      .select({ amount: invoices.amount })
      .from(invoices)
      .where(
        and(
          eq(invoices.userId, userId),
          eq(invoices.status, 'paid'),
          gte(invoices.paidAt!, startDate),
          lte(invoices.paidAt!, endDate)
        )
      );

    // Initialize aggregators
    const receitas = { receitaBruta: 0, receitaLiquida: 0, outrasReceitas: 0 };
    const custos = { custoProdutos: 0, custoServicos: 0 };
    const despesas = { 
      despesasOperacionais: 0, 
      despesasAdministrativas: 0, 
      despesasComerciais: 0, 
      despesasFinanceiras: 0, 
      outrosDespesas: 0 
    };

    const receitasPorCategoria: { [key: string]: { valor: number; cor: string } } = {};
    const despesasPorCategoria: { [key: string]: { valor: number; cor: string } } = {};

    // Process transactions
    transactionsData.forEach(transaction => {
      const amount = Number(transaction.amount);
      const categoryName = transaction.categoryName || 'Sem Categoria';
      const categoryColor = transaction.categoryColor || '#3b82f6';

      if (transaction.type === 'income') {
        receitas.receitaBruta += amount;
        
        if (!receitasPorCategoria[categoryName]) {
          receitasPorCategoria[categoryName] = { valor: 0, cor: categoryColor };
        }
        receitasPorCategoria[categoryName].valor += amount;
      } else {
        // Categorize expenses based on category names (simplified logic)
        const lowerCategoryName = categoryName.toLowerCase();
        
        if (lowerCategoryName.includes('custo') || lowerCategoryName.includes('produto')) {
          custos.custoProdutos += amount;
        } else if (lowerCategoryName.includes('serviço') || lowerCategoryName.includes('servico')) {
          custos.custoServicos += amount;
        } else if (lowerCategoryName.includes('administrativ') || lowerCategoryName.includes('admin')) {
          despesas.despesasAdministrativas += amount;
        } else if (lowerCategoryName.includes('comercial') || lowerCategoryName.includes('venda') || lowerCategoryName.includes('marketing')) {
          despesas.despesasComerciais += amount;
        } else if (lowerCategoryName.includes('financ') || lowerCategoryName.includes('juros') || lowerCategoryName.includes('banco')) {
          despesas.despesasFinanceiras += amount;
        } else {
          despesas.despesasOperacionais += amount;
        }

        if (!despesasPorCategoria[categoryName]) {
          despesasPorCategoria[categoryName] = { valor: 0, cor: categoryColor };
        }
        despesasPorCategoria[categoryName].valor += amount;
      }
    });

    // Add paid invoices to revenue
    paidInvoicesData.forEach(invoice => {
      const amount = Number(invoice.amount);
      receitas.receitaBruta += amount;
      
      if (!receitasPorCategoria['Faturas Pagas']) {
        receitasPorCategoria['Faturas Pagas'] = { valor: 0, cor: '#10b981' };
      }
      receitasPorCategoria['Faturas Pagas'].valor += amount;
    });

    // Calculate net revenue (assuming no deductions for simplicity)
    receitas.receitaLiquida = receitas.receitaBruta;

    // Calculate results
    const totalCustos = custos.custoProdutos + custos.custoServicos;
    const totalDespesas = despesas.despesasOperacionais + despesas.despesasAdministrativas + 
                         despesas.despesasComerciais + despesas.despesasFinanceiras + despesas.outrosDespesas;
    
    const lucroOperacional = receitas.receitaLiquida - totalCustos - totalDespesas;
    const lucroLiquido = lucroOperacional; // Simplified - no taxes/other adjustments

    return {
      receitas,
      custos,
      despesas,
      resultados: {
        receitaBruta: receitas.receitaBruta,
        receitaLiquida: receitas.receitaLiquida,
        lucroOperacional,
        lucroLiquido,
      },
      detalhamento: {
        receitasPorCategoria: Object.entries(receitasPorCategoria).map(([categoria, data]) => ({
          categoria,
          valor: data.valor,
          cor: data.cor,
        })),
        despesasPorCategoria: Object.entries(despesasPorCategoria).map(([categoria, data]) => ({
          categoria,
          valor: data.valor,
          cor: data.cor,
        })),
      },
    };
  }
}

export const storage = new DatabaseStorage();
