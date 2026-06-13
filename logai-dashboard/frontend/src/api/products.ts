import api from './client';
import type { Product, ProductCreate, ProductUpdate } from '../types/product';

export const getProducts = async (params: {
  search?: string;
  category?: string;
  status?: string;
  page?: number;
  limit?: number;
}) => {
  const { data } = await api.get<{ items: Product[]; total: number }>('/products', { params });
  return data;
};

export const getProduct = async (id: number) => {
  const { data } = await api.get<Product>(`/products/${id}`);
  return data;
};

export const createProduct = async (product: ProductCreate) => {
  const { data } = await api.post<Product>('/products', product);
  return data;
};

export const updateProduct = async (id: number, product: ProductUpdate) => {
  const { data } = await api.put<Product>(`/products/${id}`, product);
  return data;
};

export const archiveProduct = async (id: number) => {
  const { data } = await api.delete<Product>(`/products/${id}`);
  return data;
};

export const uploadProductImage = async (id: number, file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<{ image_url: string }>(`/products/${id}/upload-image`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
};

export const getLowStockProducts = async () => {
  const { data } = await api.get<Product[]>('/products/low-stock');
  return data;
};
