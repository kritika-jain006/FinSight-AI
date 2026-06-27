import React from "react";

interface DataTableProps<T> {
  headers: string[];
  data: T[];
  renderRow: (item: T, index: number) => React.ReactNode;
  emptyStateMessage?: string;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
}

function DataTable<T>({
  headers,
  data,
  renderRow,
  emptyStateMessage = "No records found.",
  searchPlaceholder,
  searchValue,
  onSearchChange,
}: DataTableProps<T>) {
  return (
    <div className="space-y-4">
      {/* Table Search & Actions Header */}
      {searchPlaceholder && onSearchChange && (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="relative w-full sm:max-w-xs">
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition duration-200"
            />
          </div>
        </div>
      )}

      {/* Table Structure */}
      <div className="w-full overflow-hidden border border-slate-800/80 bg-slate-900/30 backdrop-blur-md rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/50">
                {headers.map((header, idx) => (
                  <th
                    key={idx}
                    className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-950/10">
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={headers.length}
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    {emptyStateMessage}
                  </td>
                </tr>
              ) : (
                data.map((item, idx) => renderRow(item, idx))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default DataTable;
