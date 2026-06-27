import React from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, description, action }) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-5 mb-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">
          {title}
        </h2>
        {description && (
          <p className="text-xs text-slate-400 mt-1 font-medium">{description}</p>
        )}
      </div>
      {action && <div className="w-full md:w-auto flex justify-start">{action}</div>}
    </div>
  );
};

export default PageHeader;
