import React from 'react';
import type { Product } from '../../types/product';
import { ProductStatusBadge } from '../ui/badge';
import { Edit2, Archive, AlertTriangle } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onEdit: (product: Product) => void;
  onArchive: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onEdit,
  onArchive,
}) => {
  const isLowStock = product.stock_quantity <= product.low_stock_threshold;

  return (
    <div className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col group">
      {/* Product Image */}
      <div className="h-40 bg-slate-50 border-b border-slate-100 flex items-center justify-center relative overflow-hidden p-4">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="text-slate-300 text-xs font-semibold select-none bg-slate-100 w-full h-full rounded-lg flex items-center justify-center">
            No Image
          </div>
        )}
        <div className="absolute top-3 right-3">
          <ProductStatusBadge status={product.status} />
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
            {product.category}
          </span>
          <h4 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-brand-500 transition-colors mt-0.5">
            {product.name}
          </h4>
          <span className="text-xs text-slate-500 font-mono block mt-0.5">
            SKU: {product.sku}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-455 text-slate-400 block">Price</span>
            <span className="text-sm font-bold text-slate-800">${product.price.toFixed(2)}</span>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 block">Stock</span>
            <span
              className={`text-sm font-bold flex items-center gap-1 justify-end ${
                isLowStock ? 'text-rose-600' : 'text-slate-800'
              }`}
            >
              {isLowStock && <AlertTriangle size={14} className="text-rose-500 animate-bounce" />}
              {product.stock_quantity}
            </span>
          </div>
        </div>

        {/* Card Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <button
            onClick={() => onEdit(product)}
            className="flex-1 py-1.5 text-xs font-semibold text-slate-650 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors flex items-center justify-center gap-1.5 border border-slate-150 border-slate-100"
          >
            <Edit2 size={13} />
            Edit
          </button>
          <button
            onClick={() => onArchive(product)}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-100"
            title="Archive Product"
          >
            <Archive size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
