import React from "react";

interface LoadingSpinnerProps {
  message?: string;
  fullPage?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = "Loading data...",
  fullPage = false,
}) => {
  const spinnerContent = (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="relative flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin"></div>
        <div className="absolute text-[9px] font-bold text-slate-400 tracking-wider">
          FS
        </div>
      </div>
      {message && (
        <p className="mt-4 text-xs font-semibold text-slate-400 tracking-wider animate-pulse">
          {message}
        </p>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-100">
        {spinnerContent}
      </div>
    );
  }

  return spinnerContent;
};

export default LoadingSpinner;
