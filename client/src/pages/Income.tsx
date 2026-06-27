import { useEffect, useState } from "react";
import API from "../services/api";
import DataTable from "../components/DataTable";
import PageHeader from "../components/PageHeader";
import PrimaryButton from "../components/PrimaryButton";
import InputField from "../components/InputField";
import ConfirmationModal from "../components/ConfirmationModal";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import { FiPlus, FiEdit2, FiTrash2, FiDollarSign, FiCalendar, FiBriefcase, FiAlertCircle } from "react-icons/fi";

interface IncomeItem {
  _id: string;
  source: string;
  amount: number;
  date: string;
}

const Income = () => {
  const [incomes, setIncomes] = useState<IncomeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedIncome, setSelectedIncome] = useState<IncomeItem | null>(null);
  
  // Form Fields
  const [source, setSource] = useState("");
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

  const fetchIncome = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await API.get("/income");
      setIncomes(data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch income transactions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncome();
  }, []);

  const openAddModal = () => {
    setModalMode("add");
    setSelectedIncome(null);
    setSource("");
    setAmount("");
    // Default to current date in local YYYY-MM-DD
    setDate(new Date().toISOString().split("T")[0]);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (item: IncomeItem) => {
    setModalMode("edit");
    setSelectedIncome(item);
    setSource(item.source);
    setAmount(item.amount.toString());
    // Format date properly for HTML input type="date"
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

    if (!source || !amount || !date) {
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
        const { data } = await API.post("/income", {
          source,
          amount: numAmount,
          date,
        });
        setIncomes((prev) => [data, ...prev]);
      } else {
        if (!selectedIncome) return;
        const { data } = await API.put(`/income/${selectedIncome._id}`, {
          source,
          amount: numAmount,
          date,
        });
        setIncomes((prev) =>
          prev.map((item) => (item._id === selectedIncome._id ? data : item))
        );
      }
      setIsModalOpen(false);
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.message || "Failed to save income transaction.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      await API.delete(`/income/${deleteId}`);
      setIncomes((prev) => prev.filter((item) => item._id !== deleteId));
      setIsDeleteOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  // Filter incomes by search query
  const filteredIncomes = incomes.filter((item) =>
    item.source.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Total Income calculation
  const totalIncomeSum = incomes.reduce((sum, item) => sum + item.amount, 0);

  if (loading) {
    return <LoadingSpinner message="Fetching income records..." />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <PageHeader
        title="Income Management"
        description="Track and analyze your income sources and earnings history."
        action={
          <PrimaryButton variant="primary" onClick={openAddModal}>
            <FiPlus className="w-5 h-5 mr-2" />
            Add Income
          </PrimaryButton>
        }
      />

      {/* Overview Stat Card */}
      {incomes.length > 0 && (
        <div className="bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 border border-emerald-500/20 rounded-2xl p-6 shadow-xl backdrop-blur-md max-w-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
              Cumulative Income
            </span>
            <span className="text-3xl font-extrabold text-emerald-400 mt-1 block">
              ₹{totalIncomeSum.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-500/10 text-emerald-400 shadow-inner">
            <FiBriefcase className="w-6 h-6" />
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
      {incomes.length === 0 ? (
        <EmptyState
          title="No income transactions yet"
          message="Keep your accounts up to date by recording your salary, freelance payments, or investments."
          action={
            <PrimaryButton variant="primary" onClick={openAddModal}>
              <FiPlus className="w-4 h-4 mr-1.5" />
              Add Income
            </PrimaryButton>
          }
        />
      ) : (
        <DataTable
          headers={["Source", "Date", "Amount", "Actions"]}
          data={filteredIncomes}
          searchPlaceholder="Search income by source..."
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          emptyStateMessage="No income matches your search criteria."
          renderRow={(item) => (
            <tr key={item._id} className="hover:bg-slate-900/40 transition">
              <td className="px-6 py-4.5 text-sm font-semibold text-slate-100">
                {item.source}
              </td>
              <td className="px-6 py-4.5 text-sm text-slate-400">
                {new Date(item.date).toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </td>
              <td className="px-6 py-4.5 text-sm font-bold text-emerald-400">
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
              {modalMode === "add" ? "Add Income Transaction" : "Edit Income Transaction"}
            </h3>

            {formError && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <InputField
                label="Source / Description"
                placeholder="e.g. Salary, Freelance Work"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                disabled={formLoading}
                required
              />

              <InputField
                label="Amount (₹)"
                type="number"
                placeholder="e.g. 50000"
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
                <PrimaryButton type="submit" loading={formLoading} variant="success">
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
        title="Delete Income Record"
        message="Are you sure you want to delete this income transaction? This action is permanent and will decrease your dashboard balance immediately."
        confirmText="Yes, delete it"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteOpen(false)}
        loading={deleteLoading}
      />
    </div>
  );
};

export default Income;
