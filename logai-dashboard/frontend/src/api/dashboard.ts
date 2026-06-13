import api from './client';

export interface DashboardStats {
  total_products: number;
  active_products: number;
  low_stock_count: number;
  total_orders: number;
  pending_orders: number;
  total_revenue: number;
  aov: number;
}

export interface SalesTrendItem {
  date: string;
  revenue: number;
  orders: number;
}

export interface OrderDistributionItem {
  status: string;
  count: number;
}

export interface TopProductItem {
  product_id: number;
  name: string;
  sku: string;
  units_sold: number;
  revenue: number;
}

export const getDashboardStats = async () => {
  const { data } = await api.get<DashboardStats>('/dashboard/stats');
  return data;
};

export const getSalesTrend = async () => {
  const { data } = await api.get<SalesTrendItem[]>('/dashboard/sales-trend');
  return data;
};

export const getOrderDistribution = async () => {
  const { data } = await api.get<OrderDistributionItem[]>('/dashboard/order-distribution');
  return data;
};

export const getTopProducts = async () => {
  const { data } = await api.get<TopProductItem[]>('/dashboard/top-products');
  return data;
};
