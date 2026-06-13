export interface Product {
  id: number;
  name: string;
  sku: string;
  description: string | null;
  category: string;
  price: number;
  cost_price: number;
  stock_quantity: number;
  low_stock_threshold: number;
  status: 'active' | 'inactive' | 'archived';
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductCreate {
  name: string;
  sku: string;
  description?: string;
  category: string;
  price: number;
  cost_price: number;
  stock_quantity: number;
  low_stock_threshold?: number;
  status?: 'active' | 'inactive' | 'archived';
  image_url?: string;
}

export interface ProductUpdate {
  name?: string;
  sku?: string;
  description?: string;
  category?: string;
  price?: number;
  cost_price?: number;
  stock_quantity?: number;
  low_stock_threshold?: number;
  status?: 'active' | 'inactive' | 'archived';
  image_url?: string;
}
