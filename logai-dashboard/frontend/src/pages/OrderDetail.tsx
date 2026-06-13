import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOrder, useUpdateOrderStatusMutation } from '../hooks/useOrders';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  FulfillmentStatusBadge,
} from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { ArrowLeft, User, Mail, Phone, Calendar, CreditCard, Box, FileText } from 'lucide-react';
import { toast } from 'sonner';

const ORDER_STATUSES = [
  { value: 'draft', label: 'Draft' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'returned', label: 'Returned' },
];

const PAYMENT_STATUSES = [
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'paid', label: 'Paid' },
  { value: 'refunded', label: 'Refunded' },
];

const FULFILLMENT_STATUSES = [
  { value: 'unfulfilled', label: 'Unfulfilled' },
  { value: 'partial', label: 'Partial' },
  { value: 'fulfilled', label: 'Fulfilled' },
];

export const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const orderId = parseInt(id || '0');

  // Fetch Order
  const { data: order, isLoading, error } = useOrder(orderId);

  // Status mutation
  const updateStatusMutation = useUpdateOrderStatusMutation();

  const handleStatusChange = async (type: 'status' | 'payment_status' | 'fulfillment_status', value: string) => {
    try {
      await updateStatusMutation.mutateAsync({
        id: orderId,
        statusUpdate: { [type]: value },
      });
      toast.success(`Order ${type.replace('_', ' ')} updated successfully.`);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to update order status.');
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-6 bg-slate-200 rounded w-1/4"></div>
        <div className="h-24 bg-white border border-slate-200 rounded-2xl"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 bg-white border border-slate-200 rounded-2xl"></div>
          <div className="space-y-6">
            <div className="h-40 bg-white border border-slate-200 rounded-2xl"></div>
            <div className="h-40 bg-white border border-slate-200 rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
        <h3 className="text-lg font-bold text-slate-800">Order not found</h3>
        <p className="text-xs text-slate-400 mt-2">The order record might have been deleted.</p>
        <Button onClick={() => navigate('/orders')} className="mt-4" variant="secondary">
          Back to Orders
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Back button and page actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/orders')}
          className="p-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-500 hover:text-slate-800 transition-all shadow-sm"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <span className="text-xs font-semibold text-slate-400">Order Operations</span>
          <h2 className="text-lg font-bold text-slate-800 leading-tight">
            Order {order.order_number}
          </h2>
        </div>
      </div>

      {/* Overview Status Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Order Status</span>
            <div className="flex items-center gap-2">
              <OrderStatusBadge status={order.status} />
              <select
                value={order.status}
                onChange={(e) => handleStatusChange('status', e.target.value)}
                className="px-2 py-1 text-xs bg-slate-50 border border-slate-200 rounded focus:outline-none text-slate-600 cursor-pointer"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1 border-l md:border-l-0 md:pl-0 pl-4 border-slate-100">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Payment Status</span>
            <div className="flex items-center gap-2">
              <PaymentStatusBadge status={order.payment_status} />
              <select
                value={order.payment_status}
                onChange={(e) => handleStatusChange('payment_status', e.target.value)}
                className="px-2 py-1 text-xs bg-slate-50 border border-slate-200 rounded focus:outline-none text-slate-600 cursor-pointer"
              >
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1 border-l md:border-l-0 md:pl-0 pl-4 border-slate-100">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Fulfillment Status</span>
            <div className="flex items-center gap-2">
              <FulfillmentStatusBadge status={order.fulfillment_status} />
              <select
                value={order.fulfillment_status}
                onChange={(e) => handleStatusChange('fulfillment_status', e.target.value)}
                className="px-2 py-1 text-xs bg-slate-50 border border-slate-200 rounded focus:outline-none text-slate-600 cursor-pointer"
              >
                {FULFILLMENT_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="text-right flex flex-col md:items-end justify-center border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
          <span className="text-xs text-slate-405 text-slate-400 flex items-center gap-1">
            <Calendar size={13} />
            Created on {formatDate(order.created_at)}
          </span>
        </div>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Order items list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
              <Box size={16} className="text-slate-400" />
              <h3 className="text-sm font-bold text-slate-800">Purchased Products</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/20 border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="px-6 py-3">Product Item</th>
                    <th className="px-6 py-3 text-right">SKU</th>
                    <th className="px-6 py-3 text-right">Unit Price</th>
                    <th className="px-6 py-3 text-right">Quantity</th>
                    <th className="px-6 py-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                  {order.items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/30">
                      <td className="px-6 py-4 font-semibold text-slate-800">{item.product_name}</td>
                      <td className="px-6 py-4 text-right font-mono text-xs text-slate-500">{item.sku}</td>
                      <td className="px-6 py-4 text-right font-mono">${item.unit_price.toFixed(2)}</td>
                      <td className="px-6 py-4 text-right font-mono font-semibold">{item.quantity}</td>
                      <td className="px-6 py-4 text-right font-mono font-bold text-slate-800">
                        ${item.total_price.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Notes Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden p-6 space-y-3">
            <div className="flex items-center gap-2 text-slate-800">
              <FileText size={16} className="text-slate-400" />
              <h4 className="text-sm font-bold">Invoicing Notes</h4>
            </div>
            <p className="text-sm text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100/50 min-h-[60px] italic">
              {order.notes || 'No processing notes left for this order.'}
            </p>
          </div>
        </div>

        {/* Right Side: Customer Cards & Totals */}
        <div className="space-y-6">
          {/* Customer info card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <User size={16} className="text-slate-400" />
              <h4 className="text-sm font-bold text-slate-850 text-slate-800">Customer Details</h4>
            </div>
            <div className="space-y-3 text-sm text-slate-600">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Full Name</span>
                <span className="font-semibold text-slate-800">{order.customer_name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-slate-400" />
                <a href={`mailto:${order.customer_email}`} className="text-xs hover:text-brand-500 transition-colors">
                  {order.customer_email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-slate-400" />
                <span className="text-xs">{order.customer_phone}</span>
              </div>
            </div>
          </div>

          {/* Pricing calculations details */}
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <CreditCard size={16} className="text-slate-400" />
              <h4 className="text-sm font-bold text-slate-850 text-slate-800">Payment Breakdown</h4>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-mono font-medium">${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Sales Tax (10%)</span>
                <span className="font-mono font-medium">${order.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Discounts applied</span>
                <span className="font-mono font-medium text-emerald-600">-${order.discount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-800 border-t border-slate-100 pt-3">
                <span>Order Total</span>
                <span className="font-mono text-lg">${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
