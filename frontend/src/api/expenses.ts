import api from "./client";
import type { Expense, ExpenseFormData, PaginatedExpenses } from "../types";

export const expenseApi = {
  getAll: async (page = 1, limit = 20) => {
    const { data } = await api.get<PaginatedExpenses>(
      `/expenses?page=${page}&limit=${limit}`
    );
    return data;
  },

  create: async (expense: ExpenseFormData) => {
    const { data } = await api.post<Expense>("/expenses", expense);
    return data;
  },

  update: async (id: string, expense: Partial<ExpenseFormData>) => {
    const { data } = await api.put<Expense>(`/expenses/${id}`, expense);
    return data;
  },

  delete: async (id: string) => {
    await api.delete(`/expenses/${id}`);
  },

  exportCsv: async (onProgress?: (loaded: number) => void) => {
    const token = localStorage.getItem("token");
    const response = await fetch("http://localhost:5000/api/expenses/export", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) throw new Error("Export failed");

    const reader = response.body?.getReader();
    if (!reader) throw new Error("No reader available");

    const chunks: BlobPart[] = [];
    let loaded = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      loaded += value.length;
      onProgress?.(loaded);
    }

    const blob = new Blob(chunks, { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "expenses.csv";
    a.click();
    URL.revokeObjectURL(url);
  },
};
