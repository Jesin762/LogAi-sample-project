import React, { useState } from 'react';
import {
  useProducts,
  useCreateProductMutation,
  useUpdateProductMutation,
  useArchiveProductMutation,
  useUploadProductImageMutation,
} from '../hooks/useProducts';
import { ProductTable } from '../components/products/ProductTable';
import { ProductCard } from '../components/products/ProductCard';
import { ProductForm } from '../components/products/ProductForm';
import { Dialog, ConfirmationDialog } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import type { Product } from '../types/product';
import { Search, Plus, Grid, List } from 'lucide-react';
import { toast } from 'sonner';

export const Products: React.FC = () => {
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [category, setCategory] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const limit = 10;

  // View style
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Modal open states
  const [formOpen, setFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | undefined>(undefined);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [productToArchive, setProductToArchive] = useState<Product | null>(null);

  // Queries and mutations
  const { data, isLoading } = useProducts({
    search: activeSearch,
    category: category || undefined,
    status: statusFilter || undefined,
    page,
    limit,
  });

  const createMutation = useCreateProductMutation();
  const updateMutation = useUpdateProductMutation();
  const archiveMutation = useArchiveProductMutation();
  const uploadImageMutation = useUploadProductImageMutation();

  const products = data?.items || [];
  const totalItems = data?.total || 0;
  const totalPages = Math.ceil(totalItems / limit);

  // Search submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchQuery);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveSearch('');
    setCategory('');
    setStatusFilter('');
    setPage(1);
  };

  const handleOpenCreateModal = () => {
    setSelectedProduct(undefined);
    setFormOpen(true);
  };

  const handleOpenEditModal = (product: Product) => {
    setSelectedProduct(product);
    setFormOpen(true);
  };

  const handleOpenArchiveConfirm = (product: Product) => {
    setProductToArchive(product);
    setConfirmOpen(true);
  };

  const handleArchiveConfirm = async () => {
    if (!productToArchive) return;
    try {
      await archiveMutation.mutateAsync(productToArchive.id);
      toast.success(`Product "${productToArchive.name}" archived successfully.`);
      setConfirmOpen(false);
      setProductToArchive(null);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to archive product.');
    }
  };

  const handleFormSubmit = async (formData: any, imageFile: File | null) => {
    try {
      let savedProduct: Product;
      
      if (selectedProduct) {
        // Edit mode
        savedProduct = await updateMutation.mutateAsync({
          id: selectedProduct.id,
          product: formData,
        });
        
        // Upload photo if selected
        if (imageFile) {
          await uploadImageMutation.mutateAsync({
            id: selectedProduct.id,
            file: imageFile,
          });
        }
        toast.success(`Product "${formData.name}" updated successfully.`);
      } else {
        // Create mode
        savedProduct = await createMutation.mutateAsync(formData);
        
        // Upload photo if selected
        if (imageFile) {
          await uploadImageMutation.mutateAsync({
            id: savedProduct.id,
            file: imageFile,
          });
        }
        toast.success(`Product "${formData.name}" created successfully.`);
      }
      setFormOpen(false);
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Error saving product metadata.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Product Catalog</h2>
          <p className="text-xs text-slate-400">View, manage stock levels, and create items in inventory.</p>
        </div>
        <Button onClick={handleOpenCreateModal} className="flex items-center gap-1.5 self-start sm:self-auto">
          <Plus size={16} />
          Add Product
        </Button>
      </div>

      {/* Filtering Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-2.5 text-slate-400" size={17} />
            <input
              type="text"
              placeholder="Search SKU or product name..."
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
          {/* Category Filter */}
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none text-slate-650 cursor-pointer"
          >
            <option value="">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Clothing">Clothing</option>
            <option value="Food">Food</option>
            <option value="Books">Books</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none text-slate-650 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="archived">Archived</option>
          </select>

          {/* Reset Filters button */}
          {(activeSearch || category || statusFilter) && (
            <button
              onClick={handleResetFilters}
              className="text-xs font-semibold text-rose-600 hover:text-rose-750 flex items-center gap-1 hover:underline transition-colors px-1"
            >
              Clear
            </button>
          )}

          {/* Layout view buttons */}
          <div className="border-l border-slate-100 pl-3 flex items-center gap-1.5">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg border transition-all ${
                viewMode === 'table'
                  ? 'bg-slate-100 border-slate-200 text-slate-800'
                  : 'bg-white border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <List size={15} />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg border transition-all ${
                viewMode === 'grid'
                  ? 'bg-slate-100 border-slate-200 text-slate-800'
                  : 'bg-white border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <Grid size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid/Table Content */}
      {viewMode === 'table' ? (
        <ProductTable
          products={products}
          isLoading={isLoading}
          onEdit={handleOpenEditModal}
          onArchive={handleOpenArchiveConfirm}
        />
      ) : (
        <>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="h-64 bg-white border border-slate-200 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 shadow-sm">
              <span className="text-base font-semibold text-slate-500 block">No products found</span>
              <span className="text-xs text-slate-400 mt-1 block">Adjust your filters to display products.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6">
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onEdit={handleOpenEditModal}
                  onArchive={handleOpenArchiveConfirm}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-505 text-slate-500">
          <span>
            Showing <span className="text-slate-800">{products.length}</span> of{' '}
            <span className="text-slate-800">{totalItems}</span> products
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

      {/* Product Creation/Editing Modal Overlay */}
      <Dialog
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={selectedProduct ? 'Edit Product Specifications' : 'Register New Product'}
        size="lg"
      >
        <ProductForm
          product={selectedProduct}
          isLoading={createMutation.isPending || updateMutation.isPending || uploadImageMutation.isPending}
          onSubmit={handleFormSubmit}
          onCancel={() => setFormOpen(false)}
        />
      </Dialog>

      {/* Archive Warning Dialog */}
      <ConfirmationDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleArchiveConfirm}
        title="Archive Product"
        message={`Are you sure you want to archive "${productToArchive?.name}"? This will soft-delete the product, hiding it from default client views.`}
        confirmText="Archive"
        confirmVariant="danger"
        isLoading={archiveMutation.isPending}
      />
    </div>
  );
};
