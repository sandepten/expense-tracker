import { useState, useEffect, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { expenseApi } from "../api/expenses";
import type { Expense, ExpenseFormData } from "../types";

const CATEGORIES = ["Food", "Transport", "Entertainment", "Utilities", "Shopping", "Health", "Other"];

export function DashboardPage() {
  const { user, logout } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const [formData, setFormData] = useState<ExpenseFormData>({
    amount: 0,
    category: "Food",
    description: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchExpenses = async () => {
    try {
      const data = await expenseApi.getAll(page);
      setExpenses(data.expenses);
      setTotalPages(data.totalPages);
    } catch {
      setError("Failed to load expenses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [page]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      if (editingId) {
        await expenseApi.update(editingId, formData);
      } else {
        await expenseApi.create(formData);
      }
      resetForm();
      fetchExpenses();
    } catch {
      setError("Failed to save expense");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (expense: Expense) => {
    setEditingId(expense._id);
    setFormData({
      amount: expense.amount,
      category: expense.category,
      description: expense.description,
      date: expense.date.split("T")[0],
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this expense?")) return;
    try {
      await expenseApi.delete(id);
      fetchExpenses();
    } catch {
      setError("Failed to delete expense");
    }
  };

  const handleExport = async () => {
    setExporting(true);
    setExportProgress(0);
    try {
      await expenseApi.exportCsv((loaded) => setExportProgress(loaded));
    } catch {
      setError("Export failed");
    } finally {
      setExporting(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      amount: 0,
      category: "Food",
      description: "",
      date: new Date().toISOString().split("T")[0],
    });
  };

  return (
    <div className="dashboard">
      <header>
        <h1>Expense Tracker</h1>
        <div className="user-info">
          <span>Welcome, {user?.name}</span>
          <button onClick={logout} className="btn-secondary">Logout</button>
        </div>
      </header>

      {error && <div className="error">{error}</div>}

      <section className="expense-form-section">
        <h2>{editingId ? "Edit Expense" : "Add Expense"}</h2>
        <form onSubmit={handleSubmit} className="expense-form">
          <input
            type="number"
            placeholder="Amount"
            value={formData.amount || ""}
            onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
            required
            min="0.01"
            step="0.01"
          />
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            required
          />
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
          <div className="form-buttons">
            <button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : editingId ? "Update" : "Add"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-secondary">
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="expenses-section">
        <div className="section-header">
          <h2>Your Expenses</h2>
          <button onClick={handleExport} disabled={exporting} className="btn-export">
            {exporting ? `Exporting... ${exportProgress} bytes` : "Export CSV"}
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading...</div>
        ) : expenses.length === 0 ? (
          <p>No expenses yet. Add your first expense above!</p>
        ) : (
          <>
            <table className="expenses-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense._id}>
                    <td>{new Date(expense.date).toLocaleDateString()}</td>
                    <td>{expense.category}</td>
                    <td>{expense.description}</td>
                    <td>${expense.amount.toFixed(2)}</td>
                    <td>
                      <button onClick={() => handleEdit(expense)} className="btn-small">Edit</button>
                      <button onClick={() => handleDelete(expense._id)} className="btn-small btn-danger">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="pagination">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                  Previous
                </button>
                <span>Page {page} of {totalPages}</span>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
