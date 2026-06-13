import React, { useState } from 'react';
import {
  useOrders,
  useCreateOrderMutation,
  useDeleteOrderMutation,
} from '../hooks/useOrders';
import { OrderTable } from '../components/orders/OrderTable';
import { OrderForm } from '../components/orders/OrderForm';
import { Dialog, ConfirmationDialog } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { Search, Plus } from 'lucide-react';
import { toast } from 'sonner';

export const Orders: React.FC = () => {
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  // Modals state
  const [formOpen, setFormOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [orderIdToDelete, setOrderIdToDelete] = useState<number | null>(null);

  // Queries & Mutations
  const { data, isLoading } = useOrders({
    search: activeSearch,
    status_filter: statusFilter || undefined,
    payment_status: paymentFilter || undefined,
    page,
    limit,
  });

  const createMutation = useCreateOrderMutation();
  const deleteMutation = useDeleteOrderMutation();

  const orders = data?.items || [];
  const totalItems = data?.total || 0;
  const totalPages = Math.ceil(totalItems / limit);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchQuery);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveSearch('');
    setStatusFilter('');
    setPaymentFilter('');
    setPage(1);
  };

  const handleOpenDeleteConfirm = (id: number) => {
    setOrderIdToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (orderIdToDelete === null) return;
    try {
      await deleteMutation.mutateAsync(orderIdToDelete);
      toast.success('Order deleted successfully.');
      setDeleteConfirmOpen(false);
      setOrderIdToDelete(null);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to delete order.');
    }
  };

  const handleCreateOrderSubmit = async (customerData: any, items: any) => {
    try {
      const orderPayload = {
        ...customerData,
        items,
      };
      await createMutation.mutateAsync(orderPayload);
      toast.success('Order created successfully.');
      setFormOpen(false);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to create order.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Order Directory</h2>
          <p className="text-xs text-slate-405 text-slate-400">Process invoices, manage fulfillment, and create client orders.</p>
        </div>
        <Button onClick={() => setFormOpen(true)} className="flex items-center gap-1.5 self-start sm:self-auto">
          <Plus size={16} />
          Create Order
        </Button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-2.5 text-slate-400" size={17} />
            <input
              type="text"
              placeholder="Search Order#, customer name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-all duration-200"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm" className="h-[38px] px-3">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          {/* Order Status */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none text-slate-650 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="returned">Returned</option>
          </select>

          {/* Payment Status */}
          <select
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none text-slate-650 cursor-pointer"
          >
            <option value="">All Payments</option>
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
          </select>

          {/* Clear Filters */}
          {(activeSearch || statusFilter || paymentFilter) && (
            <button
              onClick={handleResetFilters}
              className="text-xs font-semibold text-rose-600 hover:text-rose-750 flex items-center gap-1 hover:underline transition-colors px-1"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Orders Table view */}
      <OrderTable
        orders={orders}
        isLoading={isLoading}
        onDelete={handleOpenDeleteConfirm}
      />

      {/* Pagination control footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
          <span>
            Showing <span className="text-slate-800">{orders.length}</span> of{' '}
            <span className="text-slate-800">{totalItems}</span> orders
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
            >
              Previous
            </Button>
            <span className="px-3 py-1 bg-slate-100 border border-slate-200 rounded-lg text-slate-700">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Create Order Modal Sheet */}
      <Dialog
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title="Assemble New Customer Order"
        size="xl"
      >
        <OrderForm
          isLoading={createMutation.isPending}
          onSubmit={handleCreateOrderSubmit}
          onCancel={() => setFormOpen(false)}
        />
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Order Record"
        message="Are you sure you want to permanently delete this order? This action is irreversible and will return allocated inventory items back into the product stock (if order was confirmed/processed/shipped/delivered)."
        confirmText="Delete"
        confirmVariant="danger"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
