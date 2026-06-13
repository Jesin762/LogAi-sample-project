import React from 'react';
import type { TopProductItem } from '../../api/dashboard';

interface TopProductsTableProps {
  products: TopProductItem[];
  isLoading: boolean;
}

export const TopProductsTable: React.FC<TopProductsTableProps> = ({
  products,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm animate-pulse space-y-4">
        <div className="space-y-2">
          <div className="h-4 bg-slate-250 bg-slate-200 rounded w-1/4"></div>
          <div className="h-3 bg-slate-200 rounded w-1/3"></div>
        </div>
        <div className="space-y-3 pt-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="flex justify-between items-center py-2">
              <div className="h-4 bg-slate-100 rounded w-1/2"></div>
              <div className="h-4 bg-slate-100 rounded w-1/6"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
      <div>
        <h3 className="text-base font-bold text-slate-800">Top Performing Products</h3>
        <p className="text-xs text-slate-400 mt-0.5">Top 5 products ranked by gross revenue</p>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider pb-2">
              <th className="py-2.5 font-semibold">Product Name</th>
              <th className="py-2.5 font-semibold text-right">SKU</th>
              <th className="py-2.5 font-semibold text-right">Units Sold</th>
              <th className="py-2.5 font-semibold text-right">Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
            {products.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-slate-400 text-xs">
                  No sales recorded yet.
                </td>
              </tr>
            ) : (
              products.map((item, index) => (
                <tr key={item.product_id} className="hover:bg-slate-50/40">
                  <td className="py-3 font-semibold text-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-slate-50 flex items-center justify-center border border-slate-200 text-[10px] text-slate-500 font-bold select-none">
                        {index + 1}
                      </span>
                      <span className="truncate max-w-[200px]" title={item.name}>
                        {item.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 text-right font-mono text-xs text-slate-500">
                    {item.sku}
                  </td>
                  <td className="py-3 text-right font-mono font-semibold text-slate-605 text-slate-600">
                    {item.units_sold}
                  </td>
                  <td className="py-3 text-right font-mono font-bold text-slate-800">
                    ${item.revenue.toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
