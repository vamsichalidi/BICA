import React, { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, Search, Filter, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/components/admin/AdminLayout';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function AdminProducts() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [deleteProductId, setDeleteProductId] = useState(null);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['adminProducts'],
    queryFn: async () => {
      const allProducts = await base44.entities.Product.list('-updated_date');
      console.log('Fetched products:', allProducts.length, allProducts);
      return allProducts;
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: () => base44.entities.Category.list(),
  });

  const deleteProductMutation = useMutation({
    mutationFn: (id) => base44.entities.Product.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      setDeleteProductId(null);
    },
  });

  // Build a category-id → vehicle_type map for products that lack vehicle_type
  const categoryVehicleMap = React.useMemo(() => {
    const map = {};
    categories.forEach(c => { if (c.id && c.vehicle_type) map[c.id] = c.vehicle_type; });
    return map;
  }, [categories]);

  // Resolve effective vehicle type: use stored field, fall back to category mapping
  const getVehicleType = (p) => {
    const vt = (p.vehicle_type || '').toLowerCase();
    if (vt === 'car' || vt === 'bike') return vt;
    // Derive from category
    return categoryVehicleMap[p.category_id] || '';
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = !searchQuery || 
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.product_code?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVehicleType = vehicleTypeFilter === 'all' || getVehicleType(p) === vehicleTypeFilter;
    const matchesCategory = categoryFilter === 'all' || p.category_id === categoryFilter;
    return matchesSearch && matchesVehicleType && matchesCategory;
  });

  const filteredCategories = categories.filter(c => 
    vehicleTypeFilter === 'all' || c.vehicle_type === vehicleTypeFilter
  );

  return (
    <AdminLayout currentPage="AdminProducts">
      <header className="bg-white border-b border-gray-200 p-6 lg:p-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1A1A]">Products</h1>
        <p className="text-[#6B6B6B] text-sm mt-1">
          Manage your product catalog • Showing {filteredProducts.length} of {products.length} products
        </p>
      </header>

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6">
        {/* Actions Bar */}
        <div className="bg-white rounded-xl p-4 mb-6 shadow-sm">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B6B6B]" />
                <Input
                  placeholder="Search by name or product code..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11"
                />
              </div>
            </div>
            <Select value={vehicleTypeFilter} onValueChange={setVehicleTypeFilter}>
              <SelectTrigger className="w-full md:w-48 h-11">
                <SelectValue placeholder="Vehicle Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="car">Car</SelectItem>
                <SelectItem value="bike">Bike</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48 h-11">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {filteredCategories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Link to={createPageUrl('AdminProductFormWizard')}>
              <Button className="w-full md:w-auto h-11 bg-[#003A70] hover:bg-[#002855]">
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </Link>
          </div>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-[#6B6B6B]">Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <p className="text-[#6B6B6B] mb-4">No products found</p>
            <Link to={createPageUrl('AdminProductFormWizard')}>
              <Button className="bg-[#003A70] hover:bg-[#002855]">
                <Plus className="w-4 h-4 mr-2" />
                Create First Product
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-xl overflow-hidden shadow-sm">
                <div className="relative aspect-square bg-[#F4F4F4]">
                  {product.image_url ? (
                    <img 
                      src={product.image_url} 
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#6B6B6B]">
                      No Image
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-[#1A1A1A] truncate">{product.name}</h3>
                      <p className="text-xs text-[#6B6B6B]">{product.product_code}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    {(() => {
                      const vt = getVehicleType(product);
                      if (!vt) return null;
                      return (
                        <span className={`text-xs px-2 py-1 rounded-full ${vt === 'car' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'}`}>
                          {vt === 'car' ? 'Car' : 'Bike'}
                        </span>
                      );
                    })()}
                    {product.stock_quantity !== undefined && product.stock_quantity !== null && (
                      product.stock_quantity > 0 ? (
                        <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800">
                          In Stock: {product.stock_quantity}
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-800">
                          Out of Stock
                        </span>
                      )
                    )}
                  </div>
                  <div className="text-lg font-bold text-[#003A70] mb-4">
                    {product.price && product.price > 0 ? (
                      <>
                        ₹{product.price.toFixed(0)}
                        {product.original_price && product.original_price > product.price && (
                          <span className="text-sm text-[#6B6B6B] line-through ml-2">
                            ₹{product.original_price.toFixed(0)}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-sm text-[#6B6B6B]">Price not set</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link 
                      to={createPageUrl('AdminProductFormWizard') + `?id=${product.id}`}
                      className="flex-1"
                    >
                      <Button variant="outline" className="w-full h-9 text-sm">
                        <Pencil className="w-3 h-3 mr-2" />
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      onClick={() => setDeleteProductId(product.id)}
                      className="h-9 border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteProductId} onOpenChange={() => setDeleteProductId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this product? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteProductMutation.mutate(deleteProductId)}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}