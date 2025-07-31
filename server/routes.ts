import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, requireAuth } from "./auth";
import { insertAccountSchema, insertCategorySchema, insertTransactionSchema, insertInvoiceSchema } from "@shared/schema";
import { z } from "zod";
import { generateFinancialTip, generateFinancialAnalysis } from "./openai";

export function registerRoutes(app: Express): Server {
  // Auth middleware
  setupAuth(app);

  // Dashboard routes
  app.get('/api/dashboard', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const dashboardData = await storage.getDashboardData(userId);
      res.json(dashboardData);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // Account routes
  app.get('/api/accounts', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const accounts = await storage.getUserAccounts(userId);
      res.json(accounts);
    } catch (error) {
      console.error("Error fetching accounts:", error);
      res.status(500).json({ message: "Failed to fetch accounts" });
    }
  });

  app.post('/api/accounts', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const accountData = insertAccountSchema.parse({ ...req.body, userId });
      const account = await storage.createAccount(accountData);
      res.json(account);
    } catch (error) {
      console.error("Error creating account:", error);
      res.status(400).json({ message: "Failed to create account" });
    }
  });

  app.put('/api/accounts/:id', requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = insertAccountSchema.partial().parse(req.body);
      const account = await storage.updateAccount(id, updates);
      res.json(account);
    } catch (error) {
      console.error("Error updating account:", error);
      res.status(400).json({ message: "Failed to update account" });
    }
  });

  app.delete('/api/accounts/:id', requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteAccount(id);
      res.json({ message: "Account deleted successfully" });
    } catch (error) {
      console.error("Error deleting account:", error);
      res.status(500).json({ message: "Failed to delete account" });
    }
  });

  // Category routes
  app.get('/api/categories', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const categories = await storage.getUserCategories(userId);
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post('/api/categories', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const categoryData = insertCategorySchema.parse({ ...req.body, userId });
      const category = await storage.createCategory(categoryData);
      res.json(category);
    } catch (error) {
      console.error("Error creating category:", error);
      res.status(400).json({ message: "Failed to create category" });
    }
  });

  app.put('/api/categories/:id', requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = insertCategorySchema.partial().parse(req.body);
      const category = await storage.updateCategory(id, updates);
      res.json(category);
    } catch (error) {
      console.error("Error updating category:", error);
      res.status(400).json({ message: "Failed to update category" });
    }
  });

  app.delete('/api/categories/:id', requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteCategory(id);
      res.json({ message: "Category deleted successfully" });
    } catch (error) {
      console.error("Error deleting category:", error);
      res.status(500).json({ message: "Failed to delete category" });
    }
  });

  // Transaction routes
  app.get('/api/transactions', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { limit, accountId, categoryId, startDate, endDate } = req.query;
      
      let transactions;
      if (accountId) {
        transactions = await storage.getTransactionsByAccount(accountId as string);
      } else if (categoryId) {
        transactions = await storage.getTransactionsByCategory(categoryId as string);
      } else if (startDate && endDate) {
        transactions = await storage.getTransactionsByDateRange(
          userId, 
          new Date(startDate as string), 
          new Date(endDate as string)
        );
      } else {
        transactions = await storage.getUserTransactions(userId, limit ? parseInt(limit as string) : undefined);
      }
      
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  app.post('/api/transactions', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const transactionData = insertTransactionSchema.parse({ ...req.body, userId });
      const transaction = await storage.createTransaction(transactionData);
      res.json(transaction);
    } catch (error) {
      console.error("Error creating transaction:", error);
      res.status(400).json({ message: "Failed to create transaction" });
    }
  });

  app.put('/api/transactions/:id', requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = insertTransactionSchema.partial().parse(req.body);
      const transaction = await storage.updateTransaction(id, updates);
      res.json(transaction);
    } catch (error) {
      console.error("Error updating transaction:", error);
      res.status(400).json({ message: "Failed to update transaction" });
    }
  });

  app.delete('/api/transactions/:id', requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteTransaction(id);
      res.json({ message: "Transaction deleted successfully" });
    } catch (error) {
      console.error("Error deleting transaction:", error);
      res.status(500).json({ message: "Failed to delete transaction" });
    }
  });

  // Invoice routes
  app.get('/api/invoices', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const invoices = await storage.getUserInvoices(userId);
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ message: "Failed to fetch invoices" });
    }
  });

  app.post('/api/invoices', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const invoiceData = insertInvoiceSchema.parse({ ...req.body, userId });
      const invoice = await storage.createInvoice(invoiceData);
      res.json(invoice);
    } catch (error) {
      console.error("Error creating invoice:", error);
      res.status(400).json({ message: "Failed to create invoice" });
    }
  });

  app.put('/api/invoices/:id', requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = insertInvoiceSchema.partial().parse(req.body);
      const invoice = await storage.updateInvoice(id, updates);
      res.json(invoice);
    } catch (error) {
      console.error("Error updating invoice:", error);
      res.status(400).json({ message: "Failed to update invoice" });
    }
  });

  app.delete('/api/invoices/:id', requireAuth, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteInvoice(id);
      res.json({ message: "Invoice deleted successfully" });
    } catch (error) {
      console.error("Error deleting invoice:", error);
      res.status(500).json({ message: "Failed to delete invoice" });
    }
  });

  // DRE (Income Statement) routes
  app.get('/api/dre', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { startDate, endDate } = req.query;
      
      if (!startDate || !endDate) {
        return res.status(400).json({ message: "Start date and end date are required" });
      }

      const dreData = await storage.getDREData(
        userId, 
        new Date(startDate as string), 
        new Date(endDate as string)
      );
      res.json(dreData);
    } catch (error) {
      console.error("Error fetching DRE data:", error);
      res.status(500).json({ message: "Failed to fetch DRE data" });
    }
  });

  // AI Analysis routes
  app.get('/api/ai-analysis', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Get comprehensive financial data
      const dashboardData = await storage.getDashboardData(userId);
      const recentTransactions = await storage.getUserTransactions(userId, 20);
      const categories = await storage.getUserCategories(userId);
      
      // Prepare data for AI analysis
      const analysisData = {
        userId,
        totalBalance: parseFloat(dashboardData.totalBalance),
        monthlyRevenue: parseFloat(dashboardData.monthlyRevenue),
        monthlyExpenses: parseFloat(dashboardData.monthlyExpenses),
        recentTransactions: recentTransactions.map(t => ({
          type: t.type,
          amount: parseFloat(t.amount),
          category: categories.find(c => c.id === t.categoryId)?.name || 'Outros',
          description: t.description,
          date: t.date.toISOString()
        })),
        topExpenseCategories: dashboardData.topExpenseCategories || []
      };
      
      const analysis = await generateFinancialAnalysis(analysisData);
      res.json(analysis);
    } catch (error) {
      console.error("Error generating AI analysis:", error);
      res.status(500).json({ error: "Erro ao gerar análise financeira" });
    }
  });

  app.post('/api/ai-analysis/generate', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Get fresh comprehensive data for new analysis
      const dashboardData = await storage.getDashboardData(userId);
      const recentTransactions = await storage.getUserTransactions(userId, 20);
      const categories = await storage.getUserCategories(userId);
      
      const analysisData = {
        userId,
        totalBalance: parseFloat(dashboardData.totalBalance),
        monthlyRevenue: parseFloat(dashboardData.monthlyRevenue),
        monthlyExpenses: parseFloat(dashboardData.monthlyExpenses),
        recentTransactions: recentTransactions.map(t => ({
          type: t.type,
          amount: parseFloat(t.amount),
          category: categories.find(c => c.id === t.categoryId)?.name || 'Outros',
          description: t.description,
          date: t.date.toISOString()
        })),
        topExpenseCategories: dashboardData.topExpenseCategories || []
      };
      
      const analysis = await generateFinancialAnalysis(analysisData);
      res.json(analysis);
    } catch (error) {
      console.error("Error generating new AI analysis:", error);
      res.status(500).json({ error: "Erro ao gerar nova análise financeira" });
    }
  });

  // Legacy financial tips route (deprecated)
  app.get('/api/financial-tips/current', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      
      // Get dashboard data for AI analysis
      const dashboardData = await storage.getDashboardData(userId);
      const recentTransactions = await storage.getUserTransactions(userId, 10);
      const categories = await storage.getUserCategories(userId);
      
      // Prepare data for AI
      const tipData = {
        userId,
        totalBalance: parseFloat(dashboardData.totalBalance),
        monthlyRevenue: parseFloat(dashboardData.monthlyRevenue),
        monthlyExpenses: parseFloat(dashboardData.monthlyExpenses),
        recentTransactions: recentTransactions.map(t => ({
          type: t.type,
          amount: parseFloat(t.amount),  
          category: categories.find(c => c.id === t.categoryId)?.name || 'Outros',
          description: t.description,
          date: t.date.toISOString()
        })),
        topExpenseCategories: dashboardData.topExpenseCategories || []
      };
      
      const tip = await generateFinancialTip(tipData);
      res.json({
        ...tip,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error generating financial tip:", error);
      res.status(500).json({ error: "Erro ao gerar dica financeira" });
    }
  });

  app.post('/api/financial-tips/generate', requireAuth, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { context } = req.body;
      
      // Get fresh data for new tip
      const dashboardData = await storage.getDashboardData(userId);
      const recentTransactions = await storage.getUserTransactions(userId, 10);
      const categories = await storage.getUserCategories(userId);
      
      const tipData = {
        userId,
        totalBalance: parseFloat(dashboardData.totalBalance),
        monthlyRevenue: parseFloat(dashboardData.monthlyRevenue),
        monthlyExpenses: parseFloat(dashboardData.monthlyExpenses),
        recentTransactions: recentTransactions.map(t => ({
          type: t.type,
          amount: parseFloat(t.amount),
          category: categories.find(c => c.id === t.categoryId)?.name || 'Outros',
          description: t.description,
          date: t.date.toISOString()
        })),
        topExpenseCategories: dashboardData.topExpenseCategories || []
      };
      
      const tip = await generateFinancialTip(tipData);
      res.json({
        ...tip,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error generating new financial tip:", error);
      res.status(500).json({ error: "Erro ao gerar nova dica financeira" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
