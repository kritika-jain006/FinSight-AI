import React from "react";

interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "success";
  loading?: boolean;
  children: React.ReactNode;
}

const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  variant = "primary",
  loading = false,
  children,
  className = "",
  type = "button",
  ...props
}) => {
  const baseStyle =
    "px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center cursor-pointer shadow-md disabled:opacity-50 disabled:cursor-not-allowed min-w-[80px]";

  const variantStyles = {
    primary:
      "bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white shadow-indigo-600/10 hover:shadow-indigo-600/20",
    secondary:
      "border border-slate-800 bg-slate-900/60 hover:bg-slate-800/80 text-slate-300 hover:text-slate-100",
    danger:
      "bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white shadow-rose-600/10 hover:shadow-rose-600/20",
    success:
      "bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white shadow-emerald-600/10 hover:shadow-emerald-600/20",
  };

  return (
    <button
      type={type}
      className={`${baseStyle} ${variantStyles[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
      ) : (
        children
      )}
    </button>
  );
};

export default PrimaryButton;
