import api from './client';
import type { Order, OrderCreate, OrderUpdate, OrderStatusUpdate } from '../types/order';

export const getOrders = async (params: {
  search?: string;
  status_filter?: string;
  payment_status?: string;
  page?: number;
  limit?: number;
}) => {
  const { data } = await api.get<{ items: Order[]; total: number }>('/orders', { params });
  return data;
};

export const getOrder = async (id: number) => {
  const { data } = await api.get<Order>(`/orders/${id}`);
  return data;
};

export const createOrder = async (order: OrderCreate) => {
  const { data } = await api.post<Order>('/orders', order);
  return data;
};

export const updateOrder = async (id: number, order: OrderUpdate) => {
  const { data } = await api.put<Order>(`/orders/${id}`, order);
  return data;
};

export const updateOrderStatus = async (id: number, statusUpdate: OrderStatusUpdate) => {
  const { data } = await api.patch<Order>(`/orders/${id}/status`, statusUpdate);
  return data;
};

export const deleteOrder = async (id: number) => {
  const { data } = await api.delete<Order>(`/orders/${id}`);
  return data;
};
