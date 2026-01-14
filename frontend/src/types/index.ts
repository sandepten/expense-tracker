export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Expense {
  _id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  createdAt: string;
}

export interface ExpenseFormData {
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface PaginatedExpenses {
  expenses: Expense[];
  total: number;
  page: number;
  totalPages: number;
}
