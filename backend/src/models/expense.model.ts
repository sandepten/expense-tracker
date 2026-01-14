import mongoose, { Document, Schema, Types } from "mongoose";

export interface IExpense extends Document {
  userId: Types.ObjectId;
  amount: number;
  category: string;
  description: string;
  date: Date;
  createdAt: Date;
}

const expenseSchema = new Schema<IExpense>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

expenseSchema.index({ userId: 1, date: -1 });

export const Expense = mongoose.model<IExpense>("Expense", expenseSchema);
