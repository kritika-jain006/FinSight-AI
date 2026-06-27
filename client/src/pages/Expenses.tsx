import { useEffect, useState } from "react";
import API from "../services/api";
import DataTable from "../components/DataTable";
import PageHeader from "../components/PageHeader";
import PrimaryButton from "../components/PrimaryButton";
import InputField from "../components/InputField";
import ConfirmationModal from "../components/ConfirmationModal";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import { FiPlus, FiEdit2, FiTrash2, FiDollarSign, FiCalendar, FiTag, FiShoppingBag, FiAlertCircle } from "react-icons/fi";

interface ExpenseItem {
  _id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
}

const EXPENSE_CATEGORIES = [
  "Housing & Rent",
  "Groceries & Food",
  "Utilities & Bills",
  "Travel & Transport",
  "Entertainment & Dining",
  "Healthcare & Insurance",
  "Education",
  "Shopping & Gadgets",
  "Hobbies & Recreation",
  "Other",
];

const Expenses = () => {
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedExpense, setSelectedExpense] = useState<ExpenseItem | null>(null);

  // Form Fields
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Search Query
  const [searchQuery, setSearchQuery] = useState("");

  const fetchExpenses = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await API.get("/expenses");
      setExpenses(data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch expense transactions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const openAddModal = () => {
    setModalMode("add");
    setSelectedExpense(null);
    setTitle("");
    setCategory(EXPENSE_CATEGORIES[0]);
    setAmount("");
    setDate(new Date().toISOString().split("T")[0]);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (item: ExpenseItem) => {
    setModalMode("edit");
    setSelectedExpense(item);
    setTitle(item.title);
    setCategory(EXPENSE_CATEGORIES.includes(item.category) ? item.category : "Other");
    setAmount(item.amount.toString());
    setDate(new Date(item.date).toISOString().split("T")[0]);
    setFormError("");
    setIsModalOpen(true);
  };

  const openDeleteModal = (id: string) => {
    setDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!title || !category || !amount || !date) {
      setFormError("Please fill in all fields.");
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setFormError("Please enter a valid amount greater than 0.");
      return;
    }

    setFormLoading(true);

    try {
      if (modalMode === "add") {
        const { data } = await API.post("/expenses", {
          title,
          category,
          amount: numAmount,
          date,
        });
        setExpenses((prev) => [data, ...prev]);
      } else {
        if (!selectedExpense) return;
        const { data } = await API.put(`/expenses/${selectedExpense._id}`, {
          title,
          category,
          amount: numAmount,
          date,
        });
        setExpenses((prev) =>
          prev.map((item) => (item._id === selectedExpense._id ? data : item))
        );
      }
      setIsModalOpen(false);
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.message || "Failed to save expense transaction.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      await API.delete(`/expenses/${deleteId}`);
      setExpenses((prev) => prev.filter((item) => item._id !== deleteId));
      setIsDeleteOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  // Filter expenses by search query
  const filteredExpenses = expenses.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Total Expenses calculation
  const totalExpensesSum = expenses.reduce((sum, item) => sum + item.amount, 0);

  if (loading) {
    return <LoadingSpinner message="Fetching expense records..." />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <PageHeader
        title="Expense Management"
        description="Monitor and control your outflows, bills, and purchase habits."
        action={
          <PrimaryButton variant="primary" onClick={openAddModal}>
            <FiPlus className="w-5 h-5 mr-2" />
            Add Expense
          </PrimaryButton>
        }
      />

      {/* Overview Stat Card */}
      {expenses.length > 0 && (
        <div className="bg-gradient-to-br from-rose-500/10 to-rose-600/5 border border-rose-500/20 rounded-2xl p-6 shadow-xl backdrop-blur-md max-w-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
              Cumulative Expense
            </span>
            <span className="text-3xl font-extrabold text-rose-400 mt-1 block">
              ₹{totalExpensesSum.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-rose-500/10 text-rose-400 shadow-inner">
            <FiShoppingBag className="w-6 h-6" />
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center space-x-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
          <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Data Table */}
      {expenses.length === 0 ? (
        <EmptyState
          title="No expenses registered"
          message="Record your expenditures like grocery bills, rent payments, or utility invoices to start tracking cash flow."
          action={
            <PrimaryButton variant="primary" onClick={openAddModal}>
              <FiPlus className="w-4 h-4 mr-1.5" />
              Add Expense
            </PrimaryButton>
          }
        />
      ) : (
        <DataTable
          headers={["Title", "Category", "Date", "Amount", "Actions"]}
          data={filteredExpenses}
          searchPlaceholder="Search expense by title or category..."
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          emptyStateMessage="No expenses match your search criteria."
          renderRow={(item) => (
            <tr key={item._id} className="hover:bg-slate-900/40 transition">
              <td className="px-6 py-4.5 text-sm font-semibold text-slate-100">
                {item.title}
              </td>
              <td className="px-6 py-4.5 text-sm">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-350 border border-slate-700">
                  {item.category}
                </span>
              </td>
              <td className="px-6 py-4.5 text-sm text-slate-400">
                {new Date(item.date).toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </td>
              <td className="px-6 py-4.5 text-sm font-bold text-rose-400">
                ₹{item.amount.toLocaleString("en-IN")}
              </td>
              <td className="px-6 py-4.5 text-sm">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-2 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:text-white rounded-lg text-slate-400 transition"
                    title="Edit transaction"
                  >
                    <FiEdit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openDeleteModal(item._id)}
                    className="p-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 rounded-lg transition"
                    title="Delete transaction"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          )}
        />
      )}

      {/* Add / Edit Drawer Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-2xl z-10 text-slate-100">
            <h3 className="text-lg font-bold text-white mb-6">
              {modalMode === "add" ? "Add Expense Transaction" : "Edit Expense Transaction"}
            </h3>

            {formError && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <InputField
                label="Expense Description / Merchant"
                placeholder="e.g. Electricity Bill, Uber Ride"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={formLoading}
                required
              />

              {/* Category Select Dropdown */}
              <div className="space-y-1.5 w-full">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Category
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <FiTag className="w-4 h-4" />
                  </div>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    disabled={formLoading}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2.5 pl-11 pr-4 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/20 transition duration-200 text-sm appearance-none cursor-pointer"
                  >
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-slate-950">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <InputField
                label="Amount (₹)"
                type="number"
                placeholder="e.g. 1500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={formLoading}
                required
                icon={<FiDollarSign className="w-4 h-4" />}
              />

              <InputField
                label="Transaction Date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={formLoading}
                required
                icon={<FiCalendar className="w-4 h-4" />}
              />

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-800 text-sm font-semibold text-slate-400 hover:text-slate-200 transition cursor-pointer"
                  disabled={formLoading}
                >
                  Cancel
                </button>
                <PrimaryButton type="submit" loading={formLoading} variant="danger">
                  {modalMode === "add" ? "Create" : "Save Changes"}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmationModal
        isOpen={isDeleteOpen}
        title="Delete Expense Record"
        message="Are you sure you want to delete this expense transaction? This action is permanent and will modify your dashboard summaries immediately."
        confirmText="Yes, delete it"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteOpen(false)}
        loading={deleteLoading}
      />
    </div>
  );
};

export default Expenses;
