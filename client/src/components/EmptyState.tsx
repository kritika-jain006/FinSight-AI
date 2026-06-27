import React from "react";
import { FiInbox } from "react-icons/fi";

interface EmptyStateProps {
  title: string;
  message: string;
  action?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({ title, message, action }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-900/20 border border-dashed border-slate-850 rounded-2xl">
      <div className="w-14 h-14 rounded-full bg-slate-900/60 flex items-center justify-center text-slate-500 mb-4 shadow-inner border border-slate-800">
        <FiInbox className="w-7 h-7" />
      </div>
      <h3 className="text-base font-bold text-slate-350 tracking-tight">{title}</h3>
      <p className="text-xs text-slate-500 max-w-sm mt-1 mb-5">{message}</p>
      {action && action}
    </div>
  );
};

export default EmptyState;
