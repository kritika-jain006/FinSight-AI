import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  FiLayout,
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiAward,
  FiCpu,
  FiLogOut,
  FiX
} from "react-icons/fi";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: <FiLayout className="w-5 h-5" /> },
    { name: "Income", path: "/income", icon: <FiTrendingUp className="w-5 h-5" /> },
    { name: "Expenses", path: "/expenses", icon: <FiTrendingDown className="w-5 h-5" /> },
    { name: "Savings", path: "/savings", icon: <FiDollarSign className="w-5 h-5" /> },
    { name: "Purchase Goals", path: "/goals", icon: <FiAward className="w-5 h-5" /> },
    { name: "AI Recommendations", path: "/recommendations", icon: <FiCpu className="w-5 h-5" /> },
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800 text-slate-100">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-500/20">
            F
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            FinSight AI
          </span>
        </div>
        <button
          onClick={onClose}
          className="md:hidden p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <FiX className="w-6 h-6" />
        </button>
      </div>

      {/* User Status */}
      <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/40">
        <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Logged in as</div>
        <div className="font-semibold text-slate-200 truncate">{user?.name}</div>
        <div className="text-xs text-slate-400 truncate">{user?.email}</div>
      </div>

      {/* Menu Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center px-4 py-3 rounded-xl transition-all duration-200 group text-sm font-medium ${
                isActive
                  ? "bg-indigo-600/90 text-white shadow-lg shadow-indigo-600/10 font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`
            }
          >
            <span className="mr-3.5 group-hover:scale-110 transition-transform duration-200">{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/20">
        <button
          onClick={handleLogout}
          className="flex w-full items-center px-4 py-3 rounded-xl text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all duration-200"
        >
          <FiLogOut className="w-5 h-5 mr-3.5" />
          Log Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Permanent) */}
      <aside className="hidden md:block w-64 fixed inset-y-0 left-0 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Overlay + Slide-in) */}
      {isOpen && (
        <div className="fixed inset-0 z-30 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={onClose}
          />
          {/* Content panel */}
          <aside className="relative flex flex-col w-64 max-w-xs h-full bg-slate-900 shadow-2xl animate-slide-in">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
