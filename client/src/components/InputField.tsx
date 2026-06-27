import React from "react";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  error,
  icon,
  className = "",
  ...props
}) => {
  return (
    <div className="space-y-1.5 w-full">
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            {icon}
          </div>
        )}
        <input
          className={`w-full bg-slate-950 border ${
            error ? "border-rose-500/50 focus:border-rose-500" : "border-slate-800 focus:border-indigo-500"
          } rounded-xl py-2.5 ${
            icon ? "pl-11" : "px-4"
          } pr-4 text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 ${
            error ? "focus:ring-rose-500/20" : "focus:ring-indigo-500/20"
          } transition duration-200 text-sm disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
    </div>
  );
};

export default InputField;
