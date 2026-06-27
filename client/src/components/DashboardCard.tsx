import React from "react";

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: "emerald" | "rose" | "indigo" | "amber";
  description?: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  icon,
  color,
  description,
}) => {
  // Define color-specific styles matching the premium dark theme
  const colorMap = {
    emerald: {
      bg: "from-emerald-500/10 to-emerald-600/5",
      border: "border-emerald-500/20 hover:border-emerald-500/40",
      text: "text-emerald-400",
      iconBg: "bg-emerald-500/10 text-emerald-400",
    },
    rose: {
      bg: "from-rose-500/10 to-rose-600/5",
      border: "border-rose-500/20 hover:border-rose-500/40",
      text: "text-rose-400",
      iconBg: "bg-rose-500/10 text-rose-400",
    },
    indigo: {
      bg: "from-indigo-500/10 to-indigo-600/5",
      border: "border-indigo-500/20 hover:border-indigo-500/40",
      text: "text-indigo-400",
      iconBg: "bg-indigo-500/10 text-indigo-400",
    },
    amber: {
      bg: "from-amber-500/10 to-amber-600/5",
      border: "border-amber-500/20 hover:border-amber-500/40",
      text: "text-amber-400",
      iconBg: "bg-amber-500/10 text-amber-400",
    },
  };

  const style = colorMap[color];

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border ${style.border} bg-gradient-to-br ${style.bg} p-6 shadow-xl backdrop-blur-md transition-all duration-300 hover:scale-[1.02]`}
    >
      {/* Decorative glow effect */}
      <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 rounded-full bg-current opacity-[0.03] blur-xl pointer-events-none" />

      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        <div className={`p-2.5 rounded-xl ${style.iconBg} shadow-inner`}>
          {icon}
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
          {value}
        </h3>
        {description && (
          <p className="mt-1 text-xs text-slate-400 font-medium">{description}</p>
        )}
      </div>
    </div>
  );
};

export default DashboardCard;
