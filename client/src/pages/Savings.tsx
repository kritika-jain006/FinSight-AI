import { useEffect, useState } from "react";
import API from "../services/api";
import PageHeader from "../components/PageHeader";
import PrimaryButton from "../components/PrimaryButton";
import InputField from "../components/InputField";
import LoadingSpinner from "../components/LoadingSpinner";
import { FiDollarSign, FiEdit3, FiAward, FiAlertCircle, FiTrendingUp } from "react-icons/fi";

interface SavingsItem {
  _id: string;
  currentBalance: number;
}

const Savings = () => {
  const [savings, setSavings] = useState<SavingsItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal / Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [balanceInput, setBalanceInput] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchSavings = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await API.get("/savings");
      setSavings(data); // Can be null if it doesn't exist
    } catch (err) {
      console.error(err);
      setError("Failed to retrieve savings balance.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavings();
  }, []);

  const openUpdateModal = () => {
    setBalanceInput(savings ? savings.currentBalance.toString() : "0");
    setFormError("");
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const numBalance = parseFloat(balanceInput);
    if (isNaN(numBalance) || numBalance < 0) {
      setFormError("Please enter a valid non-negative savings balance.");
      return;
    }

    setFormLoading(true);

    try {
      if (!savings) {
        // Create savings record if none exists (POST /api/savings)
        const { data } = await API.post("/savings", {
          currentBalance: numBalance,
        });
        setSavings(data);
      } else {
        // Update existing record (PUT /api/savings)
        const { data } = await API.put("/savings", {
          currentBalance: numBalance,
        });
        setSavings(data);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      console.error(err);
      setFormError(err.response?.data?.message || "Failed to update savings balance.");
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading savings balance..." />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <PageHeader
        title="Savings Balance"
        description="Configure and keep track of your cash reserves and liquid savings balance."
        action={
          savings && (
            <PrimaryButton variant="primary" onClick={openUpdateModal}>
              <FiEdit3 className="w-4 h-4 mr-1.5" />
              Adjust Balance
            </PrimaryButton>
          )
        }
      />

      {error && (
        <div className="flex items-center space-x-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
          <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Balance Card */}
        <div className="lg:col-span-2 space-y-6">
          {!savings ? (
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 flex flex-col items-center text-center backdrop-blur-md">
              <div className="p-4 rounded-full bg-amber-500/10 text-amber-500 mb-4 border border-amber-500/20">
                <FiAward className="w-8 h-8 animate-bounce" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">No Savings Record Found</h3>
              <p className="text-slate-400 text-sm max-w-sm mb-6">
                Your savings account balance is currently uninitialized. Initialize it now to unlock AI goals planning and forecasting!
              </p>
              <PrimaryButton variant="primary" onClick={openUpdateModal}>
                Initialize Savings
              </PrimaryButton>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-indigo-500/10 to-purple-600/5 border border-indigo-500/20 rounded-2xl p-8 shadow-xl relative overflow-hidden backdrop-blur-md">
              <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 rounded-full bg-indigo-500/5 blur-2xl pointer-events-none" />
              
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                    Net Reserve Balance
                  </span>
                  <h3 className="text-4xl font-extrabold text-white mt-2 tracking-tight">
                    ₹{savings.currentBalance.toLocaleString("en-IN")}
                  </h3>
                </div>
                <div className="p-3.5 rounded-xl bg-indigo-500/10 text-indigo-400 shadow-inner">
                  <FiAward className="w-7 h-7" />
                </div>
              </div>

              <div className="mt-8 border-t border-slate-800/60 pt-6">
                <div className="flex items-center space-x-3.5 text-xs text-slate-400">
                  <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>Ready for AI Recommendation matches</span>
                  <div className="h-2 w-2 rounded-full bg-indigo-500" />
                  <span>Connected to Purchase Predictions</span>
                </div>
              </div>
            </div>
          )}

          {/* Context / Informative card */}
          <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-6 text-sm text-slate-400 space-y-4">
            <h4 className="font-semibold text-white">Why keep your savings balance up to date?</h4>
            <p className="leading-relaxed">
              Your <strong className="text-slate-200">Current Savings Balance</strong> represents the total amount of ready capital or cash reserves you hold. 
              FinSight AI uses this number as a starting baseline to calculate:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs">
              <li>
                <strong className="text-slate-200">Immediate Affordability:</strong> Whether you can purchase a product recommendation or goal immediately.
              </li>
              <li>
                <strong className="text-slate-200">Savings Timelines:</strong> How many months you must save surplus income to buy high-ticket goals.
              </li>
              <li>
                <strong className="text-slate-200">Financial Surplus:</strong> Calculates saving capacity relative to goal priority.
              </li>
            </ul>
          </div>
        </div>

        {/* Action / Context sidebar panel */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 backdrop-blur-md space-y-6 h-fit">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <FiTrendingUp className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-white text-sm">Grow your reserves</h4>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Record regular income and control expenses to increase your surplus capacity. You can update this balance manually whenever your bank statements change.
          </p>
          <PrimaryButton variant="secondary" className="w-full" onClick={openUpdateModal}>
            Update Manually
          </PrimaryButton>
        </div>
      </div>

      {/* Adjust Balance Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />
          {/* Card */}
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-2xl z-10 text-slate-100">
            <h3 className="text-lg font-bold text-white mb-6">
              {!savings ? "Initialize Savings Balance" : "Adjust Savings Balance"}
            </h3>

            {formError && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <InputField
                label="Current Savings Balance (₹)"
                type="number"
                placeholder="e.g. 150000"
                value={balanceInput}
                onChange={(e) => setBalanceInput(e.target.value)}
                disabled={formLoading}
                required
                icon={<FiDollarSign className="w-4 h-4" />}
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
                <PrimaryButton type="submit" loading={formLoading} variant="primary">
                  Confirm
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Savings;
