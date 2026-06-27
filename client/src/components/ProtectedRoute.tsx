import React, { useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const ProtectedRoute: React.FC = () => {
  const { user, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100">
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin"></div>
          <div className="absolute w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center font-bold text-white text-xs">
            FS
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-400 font-medium animate-pulse">
          Securing your session...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Sidebar navigation */}
      <Sidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Main app layout wrapper */}
      <div className="md:pl-64 flex flex-col min-h-screen">
        {/* Top navbar */}
        <Navbar onMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)} />

        {/* Dynamic page content */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default ProtectedRoute;
