import React from 'react';

interface TableProps {
  headers: React.ReactNode[];
  children: React.ReactNode;
  isLoading?: boolean;
  skeletonRows?: number;
}

export const Table: React.FC<TableProps> = ({
  headers,
  children,
  isLoading = false,
  skeletonRows = 5,
}) => {
  return (
    <div className="w-full overflow-x-auto bg-white rounded-xl border border-slate-200/80 shadow-sm transition-all duration-200">
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="bg-slate-50/70 border-b border-slate-200">
            {headers.map((h, i) => (
              <th
                key={i}
                className="px-6 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
          {isLoading ? (
            Array.from({ length: skeletonRows }).map((_, rIdx) => (
              <tr key={rIdx} className="hover:bg-slate-50/50">
                {headers.map((_, cIdx) => (
                  <td key={cIdx} className="px-6 py-4.5 py-4">
                    <div className="h-4 bg-slate-200/80 rounded animate-pulse w-3/4"></div>
                  </td>
                ))}
              </tr>
            ))
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  );
};
