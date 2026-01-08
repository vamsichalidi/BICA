import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Search, AlertTriangle, Package, Loader2, Edit2, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';

export default function AdminInventory() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editStock, setEditStock] = useState('');

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => base44.entities.Product.list(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, stock }) => base44.entities.Product.update(id, { stock_quantity: stock }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Stock updated');
      setEditingId(null);
    },
  });

  const lowStockProducts = products.filter(p => (p.stock_quantity || 0) <= 10);
  const outOfStock = products.filter(p => (p.stock_quantity || 0) === 0);
  const inStock = products.filter(p => (p.stock_quantity || 0) > 10);

  const filteredProducts = products.filter(p =>
    p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.sku?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveStock = (id) => {
    updateMutation.mutate({ id, stock: parseInt(editStock) || 0 });
  };

  const startEditing = (product) => {
    setEditingId(product.id);
    setEditStock(product.stock_quantity?.toString() || '0');
  };

  return (
    <AdminLayout currentPage="AdminInventory">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-xl font-bold text-[#1A1A1A]">Inventory Management</h2>
          <p className="text-sm text-[#6B6B6B]">Track and manage stock levels</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{inStock.length}</p>
                  <p className="text-xs text-[#6B6B6B]">In Stock</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-500 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{lowStockProducts.length}</p>
                  <p className="text-xs text-[#6B6B6B]">Low Stock</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-500 flex items-center justify-center">
                  <X className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{outOfStock.length}</p>
                  <p className="text-xs text-[#6B6B6B]">Out of Stock</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#003A70] flex items-center justify-center">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{products.length}</p>
                  <p className="text-xs text-[#6B6B6B]">Total Products</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Low Stock Alerts */}
        {lowStockProducts.length > 0 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2 text-yellow-800">
                <AlertTriangle className="w-5 h-5" />
                Low Stock Alerts ({lowStockProducts.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {lowStockProducts.slice(0, 5).map(p => (
                  <span key={p.id} className="px-3 py-1 bg-white rounded-full text-sm border border-yellow-200">
                    {p.name} <span className="text-red-600 font-semibold">({p.stock_quantity || 0})</span>
                  </span>
                ))}
                {lowStockProducts.length > 5 && (
                  <span className="px-3 py-1 text-sm text-yellow-700">+{lowStockProducts.length - 5} more</span>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by product name or SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Products Table */}
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#F4F4F4] border-b">
                    <tr>
                      <th className="text-left px-4 py-3 text-sm font-medium text-[#6B6B6B]">Product</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-[#6B6B6B]">SKU</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-[#6B6B6B]">Stock</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-[#6B6B6B]">Status</th>
                      <th className="text-right px-4 py-3 text-sm font-medium text-[#6B6B6B]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredProducts.map((product) => {
                      const stock = product.stock_quantity || 0;
                      const isEditing = editingId === product.id;
                      
                      return (
                        <tr key={product.id} className="hover:bg-[#F4F4F4]/50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-[#F4F4F4] rounded overflow-hidden">
                                {product.image_url && (
                                  <img src={product.image_url} alt="" className="w-full h-full object-contain" />
                                )}
                              </div>
                              <div>
                                <p className="font-medium text-sm">{product.name}</p>
                                <p className="text-xs text-[#6B6B6B]">{product.brand}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-[#6B6B6B] font-mono">{product.sku || '-'}</td>
                          <td className="px-4 py-3">
                            {isEditing ? (
                              <Input
                                type="number"
                                value={editStock}
                                onChange={(e) => setEditStock(e.target.value)}
                                className="w-20 h-8"
                                autoFocus
                              />
                            ) : (
                              <span className="font-semibold">{stock}</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              stock === 0 ? 'bg-red-100 text-red-700' :
                              stock <= 10 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-green-100 text-green-700'
                            }`}>
                              {stock === 0 ? 'Out of Stock' : stock <= 10 ? 'Low Stock' : 'In Stock'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {isEditing ? (
                              <div className="flex items-center justify-end gap-1">
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-8 w-8 text-green-600"
                                  onClick={() => handleSaveStock(product.id)}
                                >
                                  <Check className="w-4 h-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-8 w-8 text-red-600"
                                  onClick={() => setEditingId(null)}
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            ) : (
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => startEditing(product)}
                              >
                                <Edit2 className="w-4 h-4 mr-1" />
                                Update
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}