import React from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color?: 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'purple';
  isLoading?: boolean;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon,
  color = 'blue',
  isLoading = false,
}) => {
  const colorStyles = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100/50',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100/50',
    amber: 'bg-amber-50 text-amber-600 border-amber-100/50',
    rose: 'bg-rose-50 text-rose-600 border-rose-100/50',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100/50',
    purple: 'bg-purple-50 text-purple-600 border-purple-100/50',
  };

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex items-center justify-between animate-pulse">
        <div className="space-y-3 flex-1">
          <div className="h-3 bg-slate-200 rounded w-1/2"></div>
          <div className="h-6 bg-slate-200 rounded w-2/3"></div>
        </div>
        <div className="w-12 h-12 rounded-xl bg-slate-100"></div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-between group hover:-translate-y-0.5">
      <div className="space-y-1">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
          {title}
        </span>
        <span className="text-2xl font-bold text-slate-800 tracking-tight block">
          {value}
        </span>
      </div>
      <div
        className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all duration-300 group-hover:scale-105 ${colorStyles[color]}`}
      >
        {icon}
      </div>
    </div>
  );
};
