import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import { useProducts } from '../../hooks/useProducts';
import type { Product } from '../../types/product';
import { Trash2, Plus, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface FormData {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  status: string;
  payment_status: string;
  fulfillment_status: string;
  discount: number;
  notes?: string;
}

interface SelectedItem {
  product: Product;
  quantity: number;
}

interface OrderFormProps {
  onSubmit: (customerData: FormData, items: { product_id: number; quantity: number }[]) => void;
  isLoading: boolean;
  onCancel: () => void;
}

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

export const OrderForm: React.FC<OrderFormProps> = ({
  onSubmit,
  isLoading,
  onCancel,
}) => {
  // Fetch active products for selection
  const { data: productsData } = useProducts({ status: 'active', limit: 100 });
  const activeProducts = productsData?.items || [];

  // Line items state
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([]);
  
  // Selection fields
  const [currentProductId, setCurrentProductId] = useState<string>('');
  const [currentQty, setCurrentQty] = useState<number>(1);

  // Totals calculations
  const [totals, setTotals] = useState({ subtotal: 0, tax: 0, discount: 0, total: 0 });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      customer_name: '',
      customer_email: '',
      customer_phone: '',
      status: 'draft',
      payment_status: 'unpaid',
      fulfillment_status: 'unfulfilled',
      discount: 0,
      notes: '',
    },
  });

  const discountVal = watch('discount') || 0;

  // Auto-fill first product if available
  useEffect(() => {
    if (activeProducts.length > 0 && !currentProductId) {
      setCurrentProductId(activeProducts[0].id.toString());
    }
  }, [activeProducts, currentProductId]);

  // Recalculate totals when items or discount changes
  useEffect(() => {
    const subtotal = selectedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const tax = Math.round(subtotal * 0.10 * 100) / 100;
    const discount = Math.min(discountVal, subtotal);
    const total = Math.round((subtotal + tax - discount) * 100) / 100;
    setTotals({ subtotal, tax, discount, total });
  }, [selectedItems, discountVal]);

  const handleAddItem = () => {
    if (!currentProductId) return;
    const prod = activeProducts.find((p) => p.id === parseInt(currentProductId));
    if (!prod) return;

    // Check stock limit
    if (prod.stock_quantity < currentQty) {
      toast.warning(`Insufficient stock for ${prod.name}. Only ${prod.stock_quantity} available.`);
      return;
    }

    const existingIdx = selectedItems.findIndex((item) => item.product.id === prod.id);
    if (existingIdx > -1) {
      const updated = [...selectedItems];
      const newQty = updated[existingIdx].quantity + currentQty;
      if (prod.stock_quantity < newQty) {
        toast.warning(`Insufficient stock. Total requested: ${newQty}, Available: ${prod.stock_quantity}`);
        return;
      }
      updated[existingIdx].quantity = newQty;
      setSelectedItems(updated);
    } else {
      setSelectedItems([...selectedItems, { product: prod, quantity: currentQty }]);
    }
    
    // Reset qty selector
    setCurrentQty(1);
  };

  const handleRemoveItem = (index: number) => {
    const updated = [...selectedItems];
    updated.splice(index, 1);
    setSelectedItems(updated);
  };

  const handleFormSubmit = (data: FormData) => {
    if (selectedItems.length === 0) {
      toast.error('Please add at least one item to the order.');
      return;
    }
    const apiItems = selectedItems.map((item) => ({
      product_id: item.product.id,
      quantity: item.quantity,
    }));
    onSubmit(data, apiItems);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Customer Information */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-brand-500 uppercase tracking-wider border-b border-slate-100 pb-2">
            Customer Information
          </h4>
          <Input
            label="Customer Name"
            placeholder="e.g. John Doe"
            error={errors.customer_name?.message}
            {...register('customer_name', {
              required: 'Name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' },
            })}
          />
          <Input
            label="Customer Email"
            type="email"
            placeholder="e.g. john@example.com"
            error={errors.customer_email?.message}
            {...register('customer_email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' },
            })}
          />
          <Input
            label="Customer Phone"
            placeholder="e.g. +1-555-0199"
            error={errors.customer_phone?.message}
            {...register('customer_phone', {
              required: 'Phone number is required',
              minLength: { value: 6, message: 'Phone must be at least 6 characters' },
            })}
          />
          <div className="grid grid-cols-3 gap-2">
            <Select
              label="Order Status"
              options={ORDER_STATUSES}
              {...register('status', { required: 'Status is required' })}
            />
            <Select
              label="Payment"
              options={PAYMENT_STATUSES}
              {...register('payment_status', { required: 'Payment is required' })}
            />
            <Select
              label="Fulfillment"
              options={FULFILLMENT_STATUSES}
              {...register('fulfillment_status', { required: 'Fulfillment is required' })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Order Notes
            </label>
            <textarea
              placeholder="Add order processing notes..."
              className="w-full h-20 px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-all duration-200 resize-none shadow-sm"
              {...register('notes')}
            />
          </div>
        </div>

        {/* Line Items & Calculations */}
        <div className="space-y-4 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold text-brand-500 uppercase tracking-wider border-b border-slate-100 pb-2">
              Order Line Items
            </h4>

            {/* Add Item form */}
            {activeProducts.length === 0 ? (
              <div className="text-xs text-rose-500 bg-rose-50 p-2.5 rounded-lg border border-rose-100 mt-3 flex items-center gap-1.5">
                <AlertCircle size={14} />
                No active products available to order. Please create active products first.
              </div>
            ) : (
              <div className="flex gap-2 items-end mt-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="flex-1">
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Select Product
                  </label>
                  <select
                    value={currentProductId}
                    onChange={(e) => setCurrentProductId(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none text-slate-800"
                  >
                    {activeProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (${p.price.toFixed(2)} - Qty: {p.stock_quantity})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-20">
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={currentQty}
                    onChange={(e) => setCurrentQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none text-slate-800"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="px-3 py-1.5 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors flex items-center gap-1 text-xs font-semibold"
                >
                  <Plus size={14} />
                  Add
                </button>
              </div>
            )}

            {/* Items List */}
            <div className="mt-4 border border-slate-200 rounded-lg overflow-hidden max-h-[160px] overflow-y-auto bg-white">
              {selectedItems.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400">No items added yet.</div>
              ) : (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-semibold">
                      <th className="px-3 py-2">Item</th>
                      <th className="px-3 py-2 text-right">Qty</th>
                      <th className="px-3 py-2 text-right">Price</th>
                      <th className="px-3 py-2 text-right">Total</th>
                      <th className="px-3 py-2 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {selectedItems.map((item, index) => (
                      <tr key={item.product.id} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5 font-medium">{item.product.name}</td>
                        <td className="px-3 py-2.5 text-right font-mono">{item.quantity}</td>
                        <td className="px-3 py-2.5 text-right font-mono">${item.product.price.toFixed(2)}</td>
                        <td className="px-3 py-2.5 text-right font-mono font-semibold">
                          ${(item.product.price * item.quantity).toFixed(2)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(index)}
                            className="text-slate-400 hover:text-rose-600 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Pricing Calculations and Submit */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-2 mt-4">
            <div className="flex justify-between text-xs text-slate-500">
              <span>Subtotal</span>
              <span className="font-mono">${totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Tax (10%)</span>
              <span className="font-mono">${totals.tax.toFixed(2)}</span>
            </div>
            <div className="grid grid-cols-2 gap-4 items-center">
              <Input
                label="Discount ($)"
                type="number"
                step="0.01"
                placeholder="0.00"
                error={errors.discount?.message}
                {...register('discount', {
                  min: { value: 0, message: 'Discount cannot be negative' },
                })}
                className="py-1 px-2.5 text-xs"
              />
              <div className="text-right flex flex-col justify-end h-full">
                <span className="text-xs text-slate-550 text-slate-400 font-semibold">Total Order Price</span>
                <span className="text-xl font-bold text-slate-800 font-mono">${totals.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
        <Button variant="outline" type="button" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" isLoading={isLoading} disabled={selectedItems.length === 0}>
          Create Order
        </Button>
      </div>
    </form>
  );
};
