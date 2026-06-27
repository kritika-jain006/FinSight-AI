import React from "react";
import { useLocation } from "react-router-dom";
import { FiMenu, FiBell, FiUser } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

interface NavbarProps {
  onMenuToggle: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuToggle }) => {
  const { user } = useAuth();
  const location = useLocation();

  // Determine current page title
  const getPageTitle = () => {
    switch (location.pathname) {
      case "/dashboard":
        return "Dashboard";
      case "/income":
        return "Income Management";
      case "/expenses":
        return "Expense Management";
      case "/savings":
        return "Savings Balance";
      case "/goals":
        return "Purchase Goals";
      case "/recommendations":
        return "AI Financial Recommendations";
      default:
        return "FinSight AI";
    }
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-slate-800 bg-slate-900/80 px-6 backdrop-blur-md text-slate-100">
      <div className="flex items-center space-x-4">
        {/* Mobile menu trigger */}
        <button
          onClick={onMenuToggle}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden transition"
          aria-label="Toggle menu"
        >
          <FiMenu className="w-6 h-6" />
        </button>

        <h1 className="text-lg font-bold tracking-tight text-white md:text-xl">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center space-x-4">
        {/* Simple Notification Button */}
        <button className="relative rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition">
          <FiBell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-indigo-500 ring-2 ring-slate-900" />
        </button>

        {/* Vertical divider */}
        <span className="h-6 w-[1px] bg-slate-800" />

        {/* Profile Info */}
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 font-bold text-white shadow-md shadow-indigo-600/10">
            {user?.name ? user.name.charAt(0).toUpperCase() : <FiUser />}
          </div>
          <span className="hidden text-sm font-medium text-slate-200 md:inline-block">
            {user?.name}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
