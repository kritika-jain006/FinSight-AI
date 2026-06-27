import { useEffect, useState } from "react";
import API from "../services/api";
import DataTable from "../components/DataTable";
import PageHeader from "../components/PageHeader";
import PrimaryButton from "../components/PrimaryButton";
import InputField from "../components/InputField";
import ConfirmationModal from "../components/ConfirmationModal";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCheckCircle,
  FiDollarSign,
  FiStar,
  FiAlertCircle
} from "react-icons/fi";

interface GoalItem {
  _id: string;
  itemName: string;
  estimatedPrice: number;
  priority: "Low" | "Medium" | "High";
  status: "Pending" | "Achieved";
}

const PRIORITIES = ["Low", "Medium", "High"];

const Goals = () => {
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedGoal, setSelectedGoal] = useState<GoalItem | null>(null);

  // Form Fields
  const [itemName, setItemName] = useState("");
  const [estimatedPrice, setEstimatedPrice] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Search Query & Tab Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"All" | "Pending" | "Achieved">("All");

  const fetchGoals = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await API.get("/goals");
      setGoals(data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch purchase goals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const openAddModal = () => {
    setModalMode("add");
    setSelectedGoal(null);
    setItemName("");
    setEstimatedPrice("");
    setPriority("Medium");
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (item: GoalItem) => {
    setModalMode("edit");
    setSelectedGoal(item);
    setItemName(item.itemName);
    setEstimatedPrice(item.estimatedPrice.toString());
    setPriority(item.priority);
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

    if (!itemName || !estimatedPrice || !priority) {
      setFormError("Please fill in all fields.");
      return;
    }

    const numPrice = parseFloat(estimatedPrice);
    if (isNaN(numPrice) || numPrice <= 0) {
      setFormError("Please enter a valid price greater than 0.");
      return;
    }

    setFormLoading(true);

    try {
      if (modalMode === "add") {
        const { data } = await API.post("/goals", {
          itemName,
          estimatedPrice: numPrice,
          priority,
        });
        setGoals((prev) => [data, ...prev]);
      } else {
        if (!selectedGoal) return;
        const { data } = await API.put(`/goals/${selectedGoal._id}`, {
          itemName,
          estimatedPrice: numPrice,
          priority,
          status: selectedGoal.status, // Preserve status on edit
        });
        setGoals((prev) =>
          prev.map((item) => (item._id === selectedGoal._id ? data : item))
        );
      }
      setIsModalOpen(false);
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.message || "Failed to save purchase goal.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      await API.delete(`/goals/${deleteId}`);
      setGoals((prev) => prev.filter((item) => item._id !== deleteId));
      setIsDeleteOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggleStatus = async (item: GoalItem) => {
    const nextStatus = item.status === "Pending" ? "Achieved" : "Pending";
    try {
      const { data } = await API.put(`/goals/${item._id}`, {
        status: nextStatus,
      });
      setGoals((prev) =>
        prev.map((g) => (g._id === item._id ? data : g))
      );
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  // Filter and Search logic
  const filteredGoals = goals.filter((item) => {
    const matchesSearch = item.itemName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "All" ? true : item.status === activeTab;
    return matchesSearch && matchesTab;
  });

  const getPriorityBadge = (prio: string) => {
    switch (prio) {
      case "High":
        return "bg-rose-500/10 text-rose-450 border border-rose-500/20";
      case "Medium":
        return "bg-amber-500/10 text-amber-450 border border-amber-500/20";
      default:
        return "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20";
    }
  };

  if (loading) {
    return <LoadingSpinner message="Fetching your purchase goals..." />;
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader
        title="Purchase Goals"
        description="Set targets for major products or milestones, and track timelines based on priority."
        action={
          <PrimaryButton variant="primary" onClick={openAddModal}>
            <FiPlus className="w-5 h-5 mr-2" />
            Add Goal
          </PrimaryButton>
        }
      />

      {error && (
        <div className="flex items-center space-x-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
          <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-800">
        {(["All", "Pending", "Achieved"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3.5 text-sm font-semibold tracking-wide border-b-2 transition duration-200 cursor-pointer ${
              activeTab === tab
                ? "border-indigo-500 text-indigo-400 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-350"
            }`}
          >
            {tab} Goals ({goals.filter((g) => tab === "All" ? true : g.status === tab).length})
          </button>
        ))}
      </div>

      {/* Goal List View */}
      {goals.length === 0 ? (
        <EmptyState
          title="No purchase goals created"
          message="Plan your future investments like acquiring a laptop, booking a vacation, or securing down payments."
          action={
            <PrimaryButton variant="primary" onClick={openAddModal}>
              <FiPlus className="w-4 h-4 mr-1.5" />
              Add First Goal
            </PrimaryButton>
          }
        />
      ) : (
        <DataTable
          headers={["Status", "Item Name", "Priority", "Estimated Price", "Actions"]}
          data={filteredGoals}
          searchPlaceholder="Search goals by item name..."
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          emptyStateMessage="No goals found matching the filters."
          renderRow={(item) => (
            <tr
              key={item._id}
              className={`hover:bg-slate-900/40 transition ${
                item.status === "Achieved" ? "opacity-60 bg-slate-950/20" : ""
              }`}
            >
              {/* Completed Status Checkbox */}
              <td className="px-6 py-4.5 text-sm">
                <button
                  onClick={() => handleToggleStatus(item)}
                  className={`p-1.5 rounded-lg border transition ${
                    item.status === "Achieved"
                      ? "bg-emerald-500/10 border-emerald-550 text-emerald-400"
                      : "border-slate-800 text-slate-500 hover:border-slate-700 hover:text-slate-300"
                  }`}
                  title={item.status === "Achieved" ? "Mark Pending" : "Mark Achieved"}
                >
                  <FiCheckCircle className="w-5 h-5" />
                </button>
              </td>

              {/* Item Name */}
              <td className="px-6 py-4.5 text-sm font-semibold text-slate-100">
                <span className={item.status === "Achieved" ? "line-through text-slate-500" : ""}>
                  {item.itemName}
                </span>
              </td>

              {/* Priority */}
              <td className="px-6 py-4.5 text-sm">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${getPriorityBadge(item.priority)}`}>
                  {item.priority}
                </span>
              </td>

              {/* Price */}
              <td className="px-6 py-4.5 text-sm font-bold text-slate-200">
                ₹{item.estimatedPrice.toLocaleString("en-IN")}
              </td>

              {/* Action Buttons */}
              <td className="px-6 py-4.5 text-sm">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-2 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:text-white rounded-lg text-slate-400 transition"
                    title="Edit Goal"
                  >
                    <FiEdit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openDeleteModal(item._id)}
                    className="p-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 rounded-lg transition"
                    title="Delete Goal"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          )}
        />
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-2xl z-10 text-slate-100">
            <h3 className="text-lg font-bold text-white mb-6">
              {modalMode === "add" ? "Create Purchase Goal" : "Edit Purchase Goal"}
            </h3>

            {formError && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <InputField
                label="Item Name / Milestone"
                placeholder="e.g. MacBook Pro M3, Europe Trip"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                disabled={formLoading}
                required
              />

              <InputField
                label="Estimated Price (₹)"
                type="number"
                placeholder="e.g. 170000"
                value={estimatedPrice}
                onChange={(e) => setEstimatedPrice(e.target.value)}
                disabled={formLoading}
                required
                icon={<FiDollarSign className="w-4 h-4" />}
              />

              {/* Priority Select */}
              <div className="space-y-1.5 w-full">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Priority level
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <FiStar className="w-4 h-4" />
                  </div>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    disabled={formLoading}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl py-2.5 pl-11 pr-4 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/20 transition duration-200 text-sm appearance-none cursor-pointer"
                  >
                    {PRIORITIES.map((prio) => (
                      <option key={prio} value={prio} className="bg-slate-950">
                        {prio} Priority
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-800 text-sm font-semibold text-slate-400 hover:text-slate-200 transition cursor-pointer"
                  disabled={formLoading}
                >
                  Cancel
                </button>
                <PrimaryButton type="submit" loading={formLoading} variant="primary">
                  {modalMode === "add" ? "Create" : "Save Changes"}
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={isDeleteOpen}
        title="Delete Purchase Goal"
        message="Are you sure you want to delete this purchase goal? It will be removed from your predictions board immediately."
        confirmText="Yes, delete it"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteOpen(false)}
        loading={deleteLoading}
      />
    </div>
  );
};

export default Goals;
