import React from 'react';
import type { Product } from '../../types/product';
import { ProductStatusBadge } from '../ui/badge';
import { Table } from '../ui/table';
import { Edit2, Archive, AlertCircle } from 'lucide-react';

interface ProductTableProps {
  products: Product[];
  isLoading: boolean;
  onEdit: (product: Product) => void;
  onArchive: (product: Product) => void;
}

export const ProductTable: React.FC<ProductTableProps> = ({
  products,
  isLoading,
  onEdit,
  onArchive,
}) => {
  const headers = [
    'Image',
    'Name',
    'SKU',
    'Category',
    'Price',
    'Stock',
    'Status',
    'Actions',
  ];

  return (
    <Table headers={headers} isLoading={isLoading}>
      {products.length === 0 ? (
        <tr>
          <td colSpan={headers.length} className="px-6 py-12 text-center text-slate-400">
            <div className="flex flex-col items-center justify-center gap-2">
              <span className="text-base font-semibold text-slate-500">No products found</span>
              <span className="text-xs text-slate-400">Try adjusting your filters or search query.</span>
            </div>
          </td>
        </tr>
      ) : (
        products.map((product) => {
          const isLowStock = product.stock_quantity <= product.low_stock_threshold;
          return (
            <tr
              key={product.id}
              className="hover:bg-slate-50/40 transition-colors group border-b border-slate-100"
            >
              {/* Product Thumbnail */}
              <td className="px-6 py-3">
                <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center overflow-hidden p-1">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-contain rounded"
                    />
                  ) : (
                    <span className="text-[10px] font-bold text-slate-350 text-slate-400 uppercase select-none">
                      None
                    </span>
                  )}
                </div>
              </td>

              {/* Name */}
              <td className="px-6 py-4 font-semibold text-slate-800">
                <div className="flex flex-col">
                  <span>{product.name}</span>
                  {product.description && (
                    <span className="text-xs text-slate-400 font-normal line-clamp-1 max-w-[250px]">
                      {product.description}
                    </span>
                  )}
                </div>
              </td>

              {/* SKU */}
              <td className="px-6 py-4 font-mono text-xs text-slate-500">{product.sku}</td>

              {/* Category */}
              <td className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {product.category}
              </td>

              {/* Price */}
              <td className="px-6 py-4 font-bold text-slate-800">${product.price.toFixed(2)}</td>

              {/* Stock */}
              <td className="px-6 py-4">
                <div className="flex items-center gap-1.5">
                  <span className={`font-semibold ${isLowStock ? 'text-rose-600' : 'text-slate-700'}`}>
                    {product.stock_quantity}
                  </span>
                  {isLowStock && (
                    <span
                      className="flex items-center gap-0.5 text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded-full"
                      title="Stock quantity has fallen below threshold"
                    >
                      <AlertCircle size={10} />
                      Low Stock
                    </span>
                  )}
                </div>
              </td>

              {/* Status */}
              <td className="px-6 py-4">
                <ProductStatusBadge status={product.status} />
              </td>

              {/* Actions */}
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onEdit(product)}
                    className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors border border-transparent hover:border-brand-100"
                    title="Edit Product"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    onClick={() => onArchive(product)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-100"
                    title="Archive Product (Soft Delete)"
                  >
                    <Archive size={15} />
                  </button>
                </div>
              </td>
            </tr>
          );
        })
      )}
    </Table>
  );
};
