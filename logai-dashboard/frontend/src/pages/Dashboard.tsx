import React from 'react';
import {
  useDashboardStats,
  useSalesTrend,
  useOrderDistribution,
  useTopProducts,
} from '../hooks/useDashboard';
import { StatsCard } from '../components/dashboard/StatsCard';
import { SalesTrendChart } from '../components/dashboard/SalesTrendChart';
import { OrderDistributionChart } from '../components/dashboard/OrderDistributionChart';
import { TopProductsTable } from '../components/dashboard/TopProductsTable';
import {
  Package,
  CheckCircle,
  AlertTriangle,
  ShoppingCart,
  Clock,
  DollarSign,
  TrendingUp,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: trend, isLoading: trendLoading } = useSalesTrend();
  const { data: distribution, isLoading: distLoading } = useOrderDistribution();
  const { data: topProducts, isLoading: topLoading } = useTopProducts();

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="bg-gradient-to-r from-[#1a1a2e] to-[#24243e] p-6 rounded-2xl border border-slate-800 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-300">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight">Welcome to LogAI Console</h2>
          <p className="text-slate-400 text-xs font-medium">
            Real-time overview of product status, low-stock quantities, and order sales trends.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold bg-white/10 px-3 py-1.5 rounded-lg text-brand-300 border border-white/5 shadow-inner">
          <TrendingUp size={16} />
          Systems Online
        </div>
      </div>

      {/* 6 Metric Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard
          title="Total Products"
          value={stats?.total_products ?? 0}
          icon={<Package size={20} />}
          color="blue"
          isLoading={statsLoading}
        />
        <StatsCard
          title="Active Products"
          value={stats?.active_products ?? 0}
          icon={<CheckCircle size={20} />}
          color="emerald"
          isLoading={statsLoading}
        />
        <StatsCard
          title="Low Stock Alert"
          value={stats?.low_stock_count ?? 0}
          icon={<AlertTriangle size={20} />}
          color="rose"
          isLoading={statsLoading}
        />
        <StatsCard
          title="Total Orders"
          value={stats?.total_orders ?? 0}
          icon={<ShoppingCart size={20} />}
          color="indigo"
          isLoading={statsLoading}
        />
        <StatsCard
          title="Pending Orders"
          value={stats?.pending_orders ?? 0}
          icon={<Clock size={20} />}
          color="amber"
          isLoading={statsLoading}
        />
        <StatsCard
          title="Total Revenue"
          value={`$${stats?.total_revenue?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? '0.00'}`}
          icon={<DollarSign size={20} />}
          color="purple"
          isLoading={statsLoading}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SalesTrendChart data={trend || []} isLoading={trendLoading} />
        </div>
        <div>
          <OrderDistributionChart data={distribution || []} isLoading={distLoading} />
        </div>
      </div>

      {/* Bottom Grid: Top Products */}
      <div className="grid grid-cols-1 gap-6">
        <TopProductsTable products={topProducts || []} isLoading={topLoading} />
      </div>
    </div>
  );
};
