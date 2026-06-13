import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { OrderDistributionItem } from '../../api/dashboard';

interface OrderDistributionChartProps {
  data: OrderDistributionItem[];
  isLoading: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  draft: '#94a3b8',       // slate-400
  pending: '#f59e0b',     // amber-500
  confirmed: '#0ea5e9',   // sky-500
  processing: '#a855f7',  // purple-500
  shipped: '#6366f1',     // indigo-500
  delivered: '#10b981',   // emerald-500
  cancelled: '#ef4444',   // red-500
  returned: '#f97316',    // orange-500
};

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

export const OrderDistributionChart: React.FC<OrderDistributionChartProps> = ({
  data,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm h-[380px] flex flex-col justify-between animate-pulse">
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 rounded w-1/3"></div>
          <div className="h-3 bg-slate-200 rounded w-1/2"></div>
        </div>
        <div className="flex-1 bg-slate-100 rounded-xl mt-6 flex items-center justify-center text-slate-400 text-xs">
          Loading breakdown...
        </div>
      </div>
    );
  }

  // Filter out statuses with 0 counts to keep the pie chart clean
  const chartData = data
    .filter((item) => item.count > 0)
    .map((item) => ({
      name: STATUS_LABELS[item.status] || item.status,
      value: item.count,
      statusKey: item.status,
    }));

  const totalCount = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm h-[380px] flex flex-col justify-between hover:shadow-md transition-shadow duration-300">
      <div>
        <h3 className="text-base font-bold text-slate-800">Order Distribution</h3>
        <p className="text-xs text-slate-400 mt-0.5">Status breakdown of all processed orders</p>
      </div>

      {totalCount === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-xs gap-1">
          <span>No orders matching criteria</span>
          <span className="text-[10px] text-slate-300">Create an order to view charts</span>
        </div>
      ) : (
        <div className="flex-1 w-full mt-4 flex flex-col justify-center min-h-[220px]">
          <div className="h-[200px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={`cell-${entry.statusKey}`}
                      fill={STATUS_COLORS[entry.statusKey] || '#e2e8f0'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                  }}
                  formatter={(value: any) => [`${value} Orders`, 'Volume']}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Center Text displaying total orders count */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-[-5px]">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total</span>
              <span className="text-2xl font-bold text-slate-700 font-mono">{totalCount}</span>
            </div>
          </div>
          
          {/* Custom Grid Legend */}
          <div className="grid grid-cols-4 gap-x-2 gap-y-1.5 mt-3 text-[10px] font-semibold text-slate-500">
            {chartData.map((entry) => (
              <div key={entry.name} className="flex items-center gap-1.5 justify-start truncate">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: STATUS_COLORS[entry.statusKey] }}
                />
                <span className="truncate" title={entry.name}>{entry.name}</span>
                <span className="text-slate-400 font-mono">({entry.value})</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
