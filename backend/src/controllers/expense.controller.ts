import { Request, Response, NextFunction } from "express";
import { expenseService } from "../services/expense.service.js";

interface ExpenseParams {
  id: string;
}

export const expenseController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { amount, category, description, date } = req.body;
      if (!amount || !category || !description || !date) {
        return res.status(400).json({ message: "All fields are required" });
      }
      const expense = await expenseService.create(req.user!.id, {
        amount,
        category,
        description,
        date: new Date(date),
      });
      res.status(201).json(expense);
    } catch (error) {
      next(error);
    }
  },

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await expenseService.getAll(req.user!.id, page, limit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request<ExpenseParams>, res: Response, next: NextFunction) {
    try {
      const expense = await expenseService.getById(req.user!.id, req.params.id);
      res.json(expense);
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request<ExpenseParams>, res: Response, next: NextFunction) {
    try {
      const { amount, category, description, date } = req.body;
      const expense = await expenseService.update(req.user!.id, req.params.id, {
        amount,
        category,
        description,
        date: date ? new Date(date) : undefined,
      });
      res.json(expense);
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request<ExpenseParams>, res: Response, next: NextFunction) {
    try {
      await expenseService.delete(req.user!.id, req.params.id);
      res.json({ message: "Expense deleted" });
    } catch (error) {
      next(error);
    }
  },

  async exportCsv(req: Request, res: Response, next: NextFunction) {
    try {
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=expenses.csv");
      res.setHeader("Transfer-Encoding", "chunked");

      const stream = expenseService.getExportStream(req.user!.id);
      stream.pipe(res);

      stream.on("error", (err) => {
        console.error("Stream error:", err);
        if (!res.headersSent) {
          res.status(500).json({ message: "Export failed" });
        }
      });
    } catch (error) {
      next(error);
    }
  },
};
