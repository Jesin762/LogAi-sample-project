import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { Order } from '../../types/order';
import { OrderStatusBadge, PaymentStatusBadge } from '../ui/badge';
import { Table } from '../ui/table';
import { Eye, Trash2 } from 'lucide-react';

interface OrderTableProps {
  orders: Order[];
  isLoading: boolean;
  onDelete: (id: number) => void;
}

export const OrderTable: React.FC<OrderTableProps> = ({
  orders,
  isLoading,
  onDelete,
}) => {
  const navigate = useNavigate();
  const headers = [
    'Order #',
    'Customer',
    'Date Created',
    'Order Status',
    'Payment Status',
    'Total',
    'Actions',
  ];

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <Table headers={headers} isLoading={isLoading}>
      {orders.length === 0 ? (
        <tr>
          <td colSpan={headers.length} className="px-6 py-12 text-center text-slate-400">
            <div className="flex flex-col items-center justify-center gap-2">
              <span className="text-base font-semibold text-slate-505 text-slate-550 text-slate-500">No orders found</span>
              <span className="text-xs text-slate-400">Try adjusting your filters or search query.</span>
            </div>
          </td>
        </tr>
      ) : (
        orders.map((order) => (
          <tr
            key={order.id}
            onClick={() => navigate(`/orders/${order.id}`)}
            className="hover:bg-slate-50/50 transition-colors group cursor-pointer border-b border-slate-100"
          >
            {/* Order Number */}
            <td className="px-6 py-4 font-bold text-brand-650 text-brand-500 group-hover:underline">
              {order.order_number}
            </td>

            {/* Customer Details */}
            <td className="px-6 py-4">
              <div className="flex flex-col">
                <span className="font-semibold text-slate-800">{order.customer_name}</span>
                <span className="text-xs text-slate-400">{order.customer_email}</span>
              </div>
            </td>

            {/* Created At */}
            <td className="px-6 py-4 text-xs text-slate-500">{formatDate(order.created_at)}</td>

            {/* Order Status */}
            <td className="px-6 py-4">
              <OrderStatusBadge status={order.status} />
            </td>

            {/* Payment Status */}
            <td className="px-6 py-4">
              <PaymentStatusBadge status={order.payment_status} />
            </td>

            {/* Total */}
            <td className="px-6 py-4 font-bold text-slate-800">${order.total.toFixed(2)}</td>

            {/* Actions */}
            <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => navigate(`/orders/${order.id}`)}
                  className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors border border-transparent hover:border-brand-100"
                  title="View Order Details"
                >
                  <Eye size={15} />
                </button>
                <button
                  onClick={() => onDelete(order.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-100"
                  title="Delete Order"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </td>
          </tr>
        ))
      )}
    </Table>
  );
};
