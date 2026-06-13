import { useQuery } from '@tanstack/react-query';
import {
  getDashboardStats,
  getSalesTrend,
  getOrderDistribution,
  getTopProducts,
} from '../api/dashboard';

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: getDashboardStats,
  });
};

export const useSalesTrend = () => {
  return useQuery({
    queryKey: ['dashboard', 'sales-trend'],
    queryFn: getSalesTrend,
  });
};

export const useOrderDistribution = () => {
  return useQuery({
    queryKey: ['dashboard', 'order-distribution'],
    queryFn: getOrderDistribution,
  });
};

export const useTopProducts = () => {
  return useQuery({
    queryKey: ['dashboard', 'top-products'],
    queryFn: getTopProducts,
  });
};
