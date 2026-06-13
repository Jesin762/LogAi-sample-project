import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { SalesTrendItem } from '../../api/dashboard';

interface SalesTrendChartProps {
  data: SalesTrendItem[];
  isLoading: boolean;
}

export const SalesTrendChart: React.FC<SalesTrendChartProps> = ({
  data,
  isLoading,
}) => {
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm h-[380px] flex flex-col justify-between animate-pulse">
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 rounded w-1/4"></div>
          <div className="h-3 bg-slate-200 rounded w-1/3"></div>
        </div>
        <div className="flex-1 bg-slate-100 rounded-xl mt-6 flex items-center justify-center text-slate-400 text-xs">
          Loading analytics...
        </div>
      </div>
    );
  }

  // Format date names for chart display
  const chartData = data.map((item) => ({
    ...item,
    formattedDate: formatDate(item.date),
  }));

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm h-[380px] flex flex-col justify-between hover:shadow-md transition-shadow duration-300">
      <div>
        <h3 className="text-base font-bold text-slate-800">Sales Analytics</h3>
        <p className="text-xs text-slate-400 mt-0.5">Order revenue and frequency over the last 7 days</p>
      </div>

      <div className="flex-1 w-full mt-6 min-h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4f64ff" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#4f64ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="formattedDate"
              axisLine={false}
              tickLine={false}
              stroke="#94a3b8"
              fontSize={11}
              fontWeight={500}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              stroke="#94a3b8"
              fontSize={11}
              fontWeight={500}
              tickFormatter={(val) => `$${val}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontSize: '12px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
              }}
              formatter={(value: any, name: any) => {
                const nameStr = String(name || '');
                if (nameStr === 'revenue') return [`$${parseFloat(value).toFixed(2)}`, 'Revenue'];
                if (nameStr === 'orders') return [value, 'Total Orders'];
                return [value, nameStr];
              }}
              labelFormatter={(label) => `Date: ${label}`}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#4f64ff"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorRevenue)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
