import { useEffect, useState } from "react";
import API from "../services/api";
import PageHeader from "../components/PageHeader";
import PrimaryButton from "../components/PrimaryButton";
import InputField from "../components/InputField";
import LoadingSpinner from "../components/LoadingSpinner";
import {
  FiCpu,
  FiPlus,
  FiCheck,
  FiShoppingBag,
  FiDollarSign,
  FiAlertCircle,
  FiArrowRight,
  FiGrid
} from "react-icons/fi";

interface Recommendation {
  name: string;
  category: string;
  price: number;
  affordableNow: boolean;
  monthsRequired: number;
}

interface ProductItem {
  _id: string;
  name: string;
  price: number;
  category: string;
}

const INTEREST_CATEGORIES = [
  "Housing & Rent",
  "Groceries & Food",
  "Utilities & Bills",
  "Travel & Transport",
  "Entertainment & Dining",
  "Healthcare & Insurance",
  "Education",
  "Shopping & Gadgets",
  "Hobbies & Recreation",
];

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Navigation / Tabs
  const [activeView, setActiveView] = useState<"recommendations" | "interests" | "catalog">("recommendations");
  const [onboardingMode, setOnboardingMode] = useState(false);

  // Interest onboarding state
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [interestLoading, setInterestLoading] = useState(false);

  // Add Product form state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [prodName, setProdName] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodCategory, setProdCategory] = useState(INTEREST_CATEGORIES[0]);
  const [prodLoading, setProdLoading] = useState(false);
  const [prodError, setProdError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    setOnboardingMode(false);
    try {
      // 1. Fetch user interests
      let currentInterests: string[] = [];
      try {
        const intRes = await API.get("/interests");
        if (intRes.data && intRes.data.interests) {
          currentInterests = intRes.data.interests;
          setInterests(currentInterests);
          setSelectedInterests(currentInterests);
        }
      } catch (err: any) {
        if (err.response?.status === 404) {
          setOnboardingMode(true);
        } else {
          throw err;
        }
      }

      // 2. Fetch recommendations (if interests exist)
      if (currentInterests.length > 0) {
        try {
          const recRes = await API.get("/recommendations");
          setRecommendations(recRes.data || []);
        } catch (err: any) {
          // If recommendation endpoint itself 404s due to no interests
          if (err.response?.status === 404) {
            setOnboardingMode(true);
          } else {
            throw err;
          }
        }
      }

      // 3. Fetch global product catalog for testing
      const prodRes = await API.get("/products");
      setProducts(prodRes.data || []);

    } catch (err: any) {
      console.error(err);
      setError("Failed to generate recommendations. Please configure your interests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleInterest = (cat: string) => {
    setSelectedInterests((prev) =>
      prev.includes(cat) ? prev.filter((i) => i !== cat) : [...prev, cat]
    );
  };

  const handleSaveInterests = async () => {
    if (selectedInterests.length === 0) {
      alert("Please select at least one interest category.");
      return;
    }

    setInterestLoading(true);
    try {
      if (onboardingMode) {
        // Create interests record (POST /api/interests)
        await API.post("/interests", { interests: selectedInterests });
      } else {
        // Update interests record (PUT /api/interests)
        await API.put("/interests", { interests: selectedInterests });
      }
      setOnboardingMode(false);
      await fetchData(); // Reload everything
      setActiveView("recommendations");
    } catch (err) {
      console.error(err);
      alert("Failed to save interest preferences.");
    } finally {
      setInterestLoading(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProdError("");

    if (!prodName || !prodPrice || !prodCategory) {
      setProdError("Please fill in all fields.");
      return;
    }

    const priceNum = parseFloat(prodPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setProdError("Please enter a valid price greater than 0.");
      return;
    }

    setProdLoading(true);
    try {
      const { data } = await API.post("/products", {
        name: prodName,
        price: priceNum,
        category: prodCategory,
      });

      setProducts((prev) => [data, ...prev]);
      setIsProductModalOpen(false);
      setProdName("");
      setProdPrice("");
      setProdCategory(INTEREST_CATEGORIES[0]);
      
      // Refresh recommendations since a new product was created
      if (interests.includes(data.category)) {
        const recRes = await API.get("/recommendations");
        setRecommendations(recRes.data || []);
      }
    } catch (err: any) {
      console.error(err);
      setProdError("Failed to add product to catalog.");
    } finally {
      setProdLoading(false);
    }
  };

  // Seed default product catalog if empty
  const handleSeedProducts = async () => {
    setLoading(true);
    try {
      const defaultProducts = [
        { name: "iPhone 15 Pro", price: 130000, category: "Shopping & Gadgets" },
        { name: "MacBook Air M3", price: 115000, category: "Shopping & Gadgets" },
        { name: "Sony WH-1000XM5", price: 30000, category: "Shopping & Gadgets" },
        { name: "Netflix Premium Annual", price: 7999, category: "Entertainment & Dining" },
        { name: "Fine Dining Restaurant Coupon", price: 5000, category: "Entertainment & Dining" },
        { name: "Gym Membership (1 Year)", price: 15000, category: "Hobbies & Recreation" },
        { name: "GoPro Hero 12", price: 45000, category: "Hobbies & Recreation" },
        { name: "Electric Commuter Scooter", price: 35000, category: "Travel & Transport" },
        { name: "React Advanced Course", price: 12000, category: "Education" },
      ];

      for (const prod of defaultProducts) {
        await API.post("/products", prod);
      }

      await fetchData();
    } catch (err) {
      console.error(err);
      alert("Failed to seed product catalog.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Generating AI purchase recommendations..." />;
  }

  // 1. Setup Wizard (Onboarding View)
  if (onboardingMode) {
    return (
      <div className="max-w-2xl mx-auto space-y-8 py-6">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto border border-indigo-500/20 shadow-lg shadow-indigo-500/5">
            <FiCpu className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Configure Your Interests</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Choose your purchase interest categories so FinSight AI can recommend products and calculate savings timelines.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 pt-4">
          {INTEREST_CATEGORIES.map((cat) => {
            const isSelected = selectedInterests.includes(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleToggleInterest(cat)}
                className={`p-4 rounded-xl text-left border text-sm font-semibold transition cursor-pointer select-none flex items-center justify-between ${
                  isSelected
                    ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/15"
                    : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                }`}
              >
                <span>{cat}</span>
                {isSelected && <FiCheck className="w-4 h-4 text-white ml-2 flex-shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="pt-6 flex justify-center">
          <PrimaryButton
            variant="primary"
            onClick={handleSaveInterests}
            loading={interestLoading}
            disabled={selectedInterests.length === 0}
            className="px-8 py-3 rounded-xl shadow-lg text-base"
          >
            Save & Generate Recommendations
            <FiArrowRight className="w-4 h-4 ml-2" />
          </PrimaryButton>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader
        title="AI Recommendations"
        description="Personalized matches based on your interest categories and current cash capacity."
        action={
          <div className="flex space-x-3">
            <PrimaryButton
              variant={activeView === "catalog" ? "primary" : "secondary"}
              onClick={() => setActiveView(activeView === "catalog" ? "recommendations" : "catalog")}
            >
              <FiGrid className="w-4 h-4 mr-1.5" />
              {activeView === "catalog" ? "View Match List" : "Product Catalog"}
            </PrimaryButton>
          </div>
        }
      />

      {error && (
        <div className="flex items-center space-x-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
          <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs / Submenu */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveView("recommendations")}
          className={`px-6 py-3.5 text-sm font-semibold tracking-wide border-b-2 transition duration-200 cursor-pointer ${
            activeView === "recommendations"
              ? "border-indigo-500 text-indigo-400 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-350"
          }`}
        >
          Recommendations ({recommendations.length})
        </button>
        <button
          onClick={() => setActiveView("interests")}
          className={`px-6 py-3.5 text-sm font-semibold tracking-wide border-b-2 transition duration-200 cursor-pointer ${
            activeView === "interests"
              ? "border-indigo-500 text-indigo-400 font-bold"
              : "border-transparent text-slate-500 hover:text-slate-350"
          }`}
        >
          Manage Interests
        </button>
      </div>

      {/* Active Views */}

      {/* VIEW 1: RECOMMENDATIONS */}
      {activeView === "recommendations" && (
        <>
          {recommendations.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-900/20 border border-dashed border-slate-850 rounded-2xl">
              <div className="w-14 h-14 rounded-full bg-slate-900/60 flex items-center justify-center text-slate-500 mb-4 border border-slate-800 shadow-inner">
                <FiShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-slate-300">No recommended items found</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1 mb-6">
                Your selected interests do not match any products in the global database. Create products in the product catalog or pre-seed default items to start.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <PrimaryButton variant="primary" onClick={() => setIsProductModalOpen(true)}>
                  <FiPlus className="w-4 h-4 mr-1.5" />
                  Add Custom Product
                </PrimaryButton>
                <PrimaryButton variant="secondary" onClick={handleSeedProducts}>
                  Seed Default Products
                </PrimaryButton>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="bg-slate-900 border border-slate-800/80 hover:border-slate-800 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Header */}
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          {rec.category}
                        </span>
                        <h4 className="font-bold text-lg text-white mt-0.5 tracking-tight truncate max-w-[200px]" title={rec.name}>
                          {rec.name}
                        </h4>
                      </div>
                      {rec.affordableNow ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-450 border border-emerald-500/20">
                          Affordable Now
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          Saving Plan
                        </span>
                      )}
                    </div>

                    <div className="mt-6 flex items-baseline">
                      <span className="text-3xl font-extrabold text-white tracking-tight">
                        ₹{rec.price.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="mt-8 border-t border-slate-800/40 pt-4 flex justify-between items-center text-xs">
                    <span className="text-slate-500">Estimated Timeline</span>
                    <span
                      className={`font-bold ${
                        rec.monthsRequired === -1
                          ? "text-rose-400"
                          : rec.monthsRequired === 0
                          ? "text-emerald-400"
                          : "text-indigo-400"
                      }`}
                    >
                      {rec.monthsRequired === -1
                        ? "Negative cash flow"
                        : rec.monthsRequired === 0
                        ? "Ready to buy"
                        : `${rec.monthsRequired} month${rec.monthsRequired > 1 ? "s" : ""}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* VIEW 2: MANAGE INTERESTS */}
      {activeView === "interests" && (
        <div className="max-w-2xl bg-slate-900/40 border border-slate-800 rounded-2xl p-6 md:p-8 backdrop-blur-md space-y-6">
          <div>
            <h3 className="text-base font-bold text-white">Edit Preference Channels</h3>
            <p className="text-xs text-slate-400 mt-1">
              Select or deselect categories to change your recommendations feed.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {INTEREST_CATEGORIES.map((cat) => {
              const isSelected = selectedInterests.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleToggleInterest(cat)}
                  className={`p-3.5 rounded-xl text-left border text-xs font-semibold transition cursor-pointer select-none flex items-center justify-between ${
                    isSelected
                      ? "bg-indigo-600/90 border-indigo-500 text-white shadow-md shadow-indigo-600/10"
                      : "bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200 hover:border-slate-800"
                  }`}
                >
                  <span>{cat}</span>
                  {isSelected && <FiCheck className="w-4 h-4 text-white ml-2 flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <PrimaryButton
              variant="secondary"
              onClick={() => {
                setSelectedInterests(interests);
                setActiveView("recommendations");
              }}
            >
              Cancel
            </PrimaryButton>
            <PrimaryButton
              variant="primary"
              onClick={handleSaveInterests}
              loading={interestLoading}
            >
              Save Preferences
            </PrimaryButton>
          </div>
        </div>
      )}

      {/* VIEW 3: GLOBAL CATALOG */}
      {activeView === "catalog" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-white">Global Product Catalog</h3>
              <p className="text-xs text-slate-400 mt-1">
                Products configured in the database matching categories.
              </p>
            </div>
            <div className="flex space-x-2">
              {products.length === 0 && (
                <PrimaryButton variant="secondary" onClick={handleSeedProducts}>
                  Seed Default Products
                </PrimaryButton>
              )}
              <PrimaryButton variant="primary" onClick={() => setIsProductModalOpen(true)}>
                <FiPlus className="w-4 h-4 mr-1.5" />
                Add Product
              </PrimaryButton>
            </div>
          </div>

          {products.length === 0 ? (
            <div className="text-center p-12 bg-slate-900/20 border border-slate-800 rounded-xl">
              <p className="text-slate-500 text-sm">No products in global catalog yet.</p>
            </div>
          ) : (
            <div className="border border-slate-800/80 bg-slate-900/30 backdrop-blur-md rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/50">
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Product Name</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Category</th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-200">
                    {products.map((item) => (
                      <tr key={item._id} className="hover:bg-slate-900/30 transition">
                        <td className="px-6 py-4 text-sm font-semibold">{item.name}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-slate-850 text-slate-400 border border-slate-800">
                            {item.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-300">₹{item.price.toLocaleString("en-IN")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setIsProductModalOpen(false)}
          />
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-2xl z-10 text-slate-100">
            <h3 className="text-lg font-bold text-white mb-6">Create New Catalog Product</h3>

            {prodError && (
              <div className="mb-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {prodError}
              </div>
            )}

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <InputField
                label="Product Name"
                placeholder="e.g. Sony WH-1000XM5"
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                disabled={prodLoading}
                required
              />

              <InputField
                label="Product Price (₹)"
                type="number"
                placeholder="e.g. 29999"
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
                disabled={prodLoading}
                required
                icon={<FiDollarSign className="w-4 h-4" />}
              />

              <div className="space-y-1.5 w-full">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Product Category
                </label>
                <div className="relative">
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    disabled={prodLoading}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/20 text-sm appearance-none cursor-pointer"
                  >
                    {INTEREST_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-slate-950">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-800 text-sm font-semibold text-slate-400 hover:text-slate-200 transition cursor-pointer"
                  disabled={prodLoading}
                >
                  Cancel
                </button>
                <PrimaryButton type="submit" loading={prodLoading} variant="primary">
                  Create Product
                </PrimaryButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Recommendations;
