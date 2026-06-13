import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select } from '../ui/select';
import type { Product } from '../../types/product';
import { Upload } from 'lucide-react';

interface FormData {
  name: string;
  sku: string;
  description?: string;
  category: string;
  price: number;
  cost_price: number;
  stock_quantity: number;
  low_stock_threshold: number;
  status: 'active' | 'inactive' | 'archived';
}

interface ProductFormProps {
  product?: Product;
  onSubmit: (data: FormData, imageFile: File | null) => void;
  isLoading: boolean;
  onCancel: () => void;
}

const CATEGORIES = [
  { value: 'Electronics', label: 'Electronics' },
  { value: 'Clothing', label: 'Clothing' },
  { value: 'Food', label: 'Food' },
  { value: 'Books', label: 'Books' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'archived', label: 'Archived' },
];

export const ProductForm: React.FC<ProductFormProps> = ({
  product,
  onSubmit,
  isLoading,
  onCancel,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(product?.image_url || null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      name: product?.name || '',
      sku: product?.sku || '',
      description: product?.description || '',
      category: product?.category || 'Electronics',
      price: product?.price || 0,
      cost_price: product?.cost_price || 0,
      stock_quantity: product?.stock_quantity || 0,
      low_stock_threshold: product?.low_stock_threshold || 10,
      status: product?.status || 'active',
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = (data: FormData) => {
    onSubmit(data, selectedFile);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Left Side fields */}
        <div className="space-y-4">
          <Input
            label="Product Name"
            placeholder="e.g. Wireless Headphones"
            error={errors.name?.message}
            {...register('name', {
              required: 'Name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' },
            })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="SKU"
              placeholder="e.g. ELEC-001"
              error={errors.sku?.message}
              {...register('sku', {
                required: 'SKU is required',
                minLength: { value: 3, message: 'SKU must be at least 3 characters' },
              })}
            />
            <Select
              label="Category"
              options={CATEGORIES}
              error={errors.category?.message}
              {...register('category', { required: 'Category is required' })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Price ($)"
              type="number"
              step="0.01"
              placeholder="0.00"
              error={errors.price?.message}
              {...register('price', {
                required: 'Price is required',
                min: { value: 0.01, message: 'Price must be greater than 0' },
              })}
            />
            <Input
              label="Cost Price ($)"
              type="number"
              step="0.01"
              placeholder="0.00"
              error={errors.cost_price?.message}
              {...register('cost_price', {
                required: 'Cost price is required',
                min: { value: 0.01, message: 'Cost price must be greater than 0' },
              })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Stock Quantity"
              type="number"
              placeholder="0"
              error={errors.stock_quantity?.message}
              {...register('stock_quantity', {
                required: 'Stock is required',
                min: { value: 0, message: 'Stock cannot be negative' },
              })}
            />
            <Input
              label="Low Stock Threshold"
              type="number"
              placeholder="10"
              error={errors.low_stock_threshold?.message}
              {...register('low_stock_threshold', {
                required: 'Threshold is required',
                min: { value: 0, message: 'Threshold cannot be negative' },
              })}
            />
          </div>
          <Select
            label="Status"
            options={STATUS_OPTIONS}
            error={errors.status?.message}
            {...register('status', { required: 'Status is required' })}
          />
        </div>

        {/* Right Side: Description and Image upload */}
        <div className="space-y-4 flex flex-col">
          <div className="w-full">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              placeholder="Enter product description..."
              className="w-full h-32 px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 transition-all duration-200 resize-none shadow-sm"
              {...register('description')}
            />
          </div>

          {/* Image Upload Area */}
          <div className="flex-1 flex flex-col">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Product Image
            </label>
            <div className="flex-1 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-4 bg-slate-50 hover:bg-slate-100/50 hover:border-brand-300 transition-all duration-200 relative min-h-[160px]">
              {imagePreview ? (
                <div className="relative w-full h-full min-h-[150px] flex items-center justify-center group rounded-lg overflow-hidden">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-[150px] object-contain rounded"
                  />
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center">
                    <label className="cursor-pointer bg-white text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm hover:bg-slate-50 transition-colors">
                      Change Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <label className="cursor-pointer flex flex-col items-center gap-2 text-slate-400 hover:text-slate-650 transition-colors w-full h-full py-4 justify-center">
                  <Upload size={32} className="text-slate-300" />
                  <span className="text-xs font-semibold text-slate-500">Upload product photo</span>
                  <span className="text-[10px] text-slate-400">PNG, JPG, WEBP up to 5MB</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
        <Button variant="outline" type="button" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" isLoading={isLoading}>
          {product ? 'Save Changes' : 'Create Product'}
        </Button>
      </div>
    </form>
  );
};
