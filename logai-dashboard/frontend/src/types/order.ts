export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  sku: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  status: 'draft' | 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  payment_status: 'unpaid' | 'paid' | 'refunded';
  fulfillment_status: 'unfulfilled' | 'partial' | 'fulfilled';
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface OrderItemCreate {
  product_id: number;
  quantity: number;
}

export interface OrderCreate {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  status?: string;
  payment_status?: string;
  fulfillment_status?: string;
  discount?: number;
  notes?: string;
  items: OrderItemCreate[];
}

export interface OrderUpdate {
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  status?: string;
  payment_status?: string;
  fulfillment_status?: string;
  discount?: number;
  notes?: string;
}

export interface OrderStatusUpdate {
  status?: string;
  payment_status?: string;
  fulfillment_status?: string;
}
