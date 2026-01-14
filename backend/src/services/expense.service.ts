import { Expense } from "../models/expense.model.js";
import { Readable } from "stream";

interface CreateExpenseData {
  amount: number;
  category: string;
  description: string;
  date: Date;
}

export const expenseService = {
  async create(userId: string, data: CreateExpenseData) {
    return Expense.create({ ...data, userId });
  },

  async getAll(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [expenses, total] = await Promise.all([
      Expense.find({ userId }).sort({ date: -1 }).skip(skip).limit(limit),
      Expense.countDocuments({ userId }),
    ]);
    return { expenses, total, page, totalPages: Math.ceil(total / limit) };
  },

  async getById(userId: string, expenseId: string) {
    const expense = await Expense.findOne({ _id: expenseId, userId });
    if (!expense) throw { status: 404, message: "Expense not found" };
    return expense;
  },

  async update(userId: string, expenseId: string, data: Partial<CreateExpenseData>) {
    const expense = await Expense.findOneAndUpdate(
      { _id: expenseId, userId },
      data,
      { new: true }
    );
    if (!expense) throw { status: 404, message: "Expense not found" };
    return expense;
  },

  async delete(userId: string, expenseId: string) {
    const expense = await Expense.findOneAndDelete({ _id: expenseId, userId });
    if (!expense) throw { status: 404, message: "Expense not found" };
    return expense;
  },

  getExportStream(userId: string): Readable {
    const cursor = Expense.find({ userId }).sort({ date: -1 }).cursor();
    let headerSent = false;

    return new Readable({
      objectMode: true,
      async read() {
        try {
          if (!headerSent) {
            this.push("Date,Category,Description,Amount\n");
            headerSent = true;
          }

          const doc = await cursor.next();
          if (doc) {
            const line = `${doc.date.toISOString().split("T")[0]},${doc.category},"${doc.description.replace(/"/g, '""')}",${doc.amount}\n`;
            this.push(line);
          } else {
            this.push(null);
          }
        } catch (err) {
          this.destroy(err as Error);
        }
      },
    });
  },
};
