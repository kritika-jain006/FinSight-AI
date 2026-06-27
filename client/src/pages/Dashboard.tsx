import { useEffect, useState } from "react";
import API from "../services/api";
import DashboardCard from "../components/DashboardCard";
import {
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiAward,
  FiCalendar,
  FiAlertCircle,
  FiCheckCircle,
  FiHelpCircle
} from "react-icons/fi";

interface DashboardData {
  totalIncome: number;
  totalExpense: number;
  savings: number;
}

interface SavingsData {
  currentBalance: number;
}

interface PredictionData {
  itemName: string;
  estimatedPrice: number;
  currentSavings: number;
  monthlySavingCapacity: number;
  monthsRequired: number;
  affordableNow: boolean;
}

const Dashboard = () => {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [savings, setSavings] = useState<SavingsData | null>(null);
  const [predictions, setPredictions] = useState<PredictionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [dashRes, savingsRes, predRes] = await Promise.all([
        API.get("/dashboard"),
        API.get("/savings"),
        API.get("/predictions").catch(() => ({ data: [] })), // Gracefully handle predictions if none
      ]);

      setDashboard(dashRes.data);
      setSavings(savingsRes.data || { currentBalance: 0 }); // Handle null savings
      setPredictions(predRes.data || []);
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        {/* Page Header Skeleton */}
        <div className="h-10 w-48 bg-slate-800 rounded-lg"></div>

        {/* Dashboard Cards Skeleton */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-900 rounded-2xl border border-slate-800/60"></div>
          ))}
        </div>

        {/* Predictions Section Skeleton */}
        <div className="space-y-4">
          <div className="h-8 w-64 bg-slate-800 rounded-lg"></div>
          <div className="h-64 bg-slate-900 rounded-2xl border border-slate-800/60"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-slate-900/40 border border-slate-800/60 rounded-2xl">
        <FiAlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h3 className="text-lg font-bold text-white mb-2">Error Loading Dashboard</h3>
        <p className="text-slate-400 text-sm text-center mb-6">{error}</p>
        <button
          onClick={fetchData}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-5 py-2.5 rounded-xl transition duration-200"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
          Welcome Back to FinSight AI
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Here is a summary of your financial health and AI-powered purchase predictions.
        </p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          title="Total Income"
          value={`₹${dashboard?.totalIncome.toLocaleString("en-IN") || 0}`}
          icon={<FiTrendingUp className="w-6 h-6" />}
          color="emerald"
          description="All time earnings"
        />

        <DashboardCard
          title="Total Expenses"
          value={`₹${dashboard?.totalExpense.toLocaleString("en-IN") || 0}`}
          icon={<FiTrendingDown className="w-6 h-6" />}
          color="rose"
          description="All time spending"
        />

        <DashboardCard
          title="Monthly Savings"
          value={`₹${(dashboard?.savings || 0).toLocaleString("en-IN")}`}
          icon={<FiDollarSign className="w-6 h-6" />}
          color="indigo"
          description="Total surplus income"
        />

        <DashboardCard
          title="Current Savings"
          value={`₹${(savings?.currentBalance || 0).toLocaleString("en-IN")}`}
          icon={<FiAward className="w-6 h-6" />}
          color="amber"
          description="Available cash reserves"
        />
      </div>

      {/* AI Purchase Predictions Section */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 md:p-8 backdrop-blur-md">
        <div className="flex items-center space-x-2.5 mb-6">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
            <FiCalendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">AI Purchase Predictions</h3>
            <p className="text-xs text-slate-400">
              Smart timeline estimates based on goals, current savings, and monthly savings capacity.
            </p>
          </div>
        </div>

        {predictions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-800/40 flex items-center justify-center text-slate-500 mb-4">
              <FiHelpCircle className="w-6 h-6" />
            </div>
            <h4 className="font-semibold text-slate-300">No predictions available</h4>
            <p className="text-slate-500 text-xs mt-1 max-w-sm">
              Create active "Pending" goals in the Purchase Goals tab to see purchase timeline estimates here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {predictions.map((pred, idx) => {
              const progressPercent = Math.min(
                100,
                Math.round(
                  ((pred.currentSavings || 0) / (pred.estimatedPrice || 1)) * 100
                )
              );

              return (
                <div
                  key={idx}
                  className="bg-slate-900 border border-slate-800/60 rounded-xl p-5 hover:border-slate-800 transition duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Item Name & Status Badge */}
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-bold text-white tracking-tight truncate max-w-[70%]">
                        {pred.itemName}
                      </h4>
                      {pred.affordableNow ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <FiCheckCircle className="w-3 h-3 mr-1" />
                          Affordable
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          Saving
                        </span>
                      )}
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-4">
                      <div className="flex justify-between text-xs text-slate-400 mb-1.5 font-medium">
                        <span>Savings Goal Progress</span>
                        <span>{progressPercent}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            pred.affordableNow
                              ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                              : "bg-gradient-to-r from-indigo-500 to-purple-500"
                          }`}
                          style={{ width: `${progressPercent}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Financial details */}
                    <div className="grid grid-cols-2 gap-y-3 gap-x-2 mt-5 text-xs border-t border-slate-800/40 pt-4">
                      <div>
                        <span className="text-slate-500 block">Goal Price</span>
                        <span className="font-semibold text-slate-200">
                          ₹{pred.estimatedPrice.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Reserves Used</span>
                        <span className="font-semibold text-slate-200">
                          ₹{pred.currentSavings.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Saving Rate</span>
                        <span className="font-semibold text-slate-200">
                          ₹{pred.monthlySavingCapacity.toLocaleString("en-IN")}/mo
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Est. Timeline</span>
                        <span
                          className={`font-semibold ${
                            pred.monthsRequired === -1
                              ? "text-rose-400 font-bold"
                              : pred.monthsRequired === 0
                              ? "text-emerald-400 font-bold"
                              : "text-indigo-400 font-bold"
                          }`}
                        >
                          {pred.monthsRequired === -1
                            ? "Negative Savings"
                            : pred.monthsRequired === 0
                            ? "Ready"
                            : `${pred.monthsRequired} month${
                                pred.monthsRequired > 1 ? "s" : ""
                              }`}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;