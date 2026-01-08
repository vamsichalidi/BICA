import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Search, AlertTriangle, Package, TrendingDown, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function AdminInventory() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStock, setFilterStock] = useState('all');
  const [restockProduct, setRestockProduct] = useState(null);
  const [restockQty, setRestockQty] = useState('');

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['adminProducts'],
    queryFn: () => base44.entities.Product.list(),
  });

  const updateStockMutation = useMutation({
    mutationFn: ({ id, quantity }) => base44.entities.Product.update(id, { stock_quantity: quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      toast.success('Stock updated successfully');
      setRestockProduct(null);
      setRestockQty('');
    },
  });

  const outOfStock = products.filter(p => (p.stock_quantity || 0) === 0);
  const lowStock = products.filter(p => (p.stock_quantity || 0) > 0 && (p.stock_quantity || 0) < 10);
  const inStock = products.filter(p => (p.stock_quantity || 0) >= 10);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.sku?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStock === 'all' ||
                         (filterStock === 'out' && (p.stock_quantity || 0) === 0) ||
                         (filterStock === 'low' && (p.stock_quantity || 0) > 0 && (p.stock_quantity || 0) < 10) ||
                         (filterStock === 'in' && (p.stock_quantity || 0) >= 10);
    return matchesSearch && matchesFilter;
  });

  const handleRestock = () => {
    if (restockProduct && restockQty) {
      const newQty = (restockProduct.stock_quantity || 0) + parseInt(restockQty);
      updateStockMutation.mutate({ id: restockProduct.id, quantity: newQty });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">Inventory Management</h1>
        <p className="text-[#6B6B6B]">Track stock levels and manage inventory</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-red-600">{outOfStock.length}</p>
                <p className="text-sm text-[#6B6B6B]">Out of Stock</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-l-4 border-l-yellow-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-600">{lowStock.length}</p>
                <p className="text-sm text-[#6B6B6B]">Low Stock (&lt;10)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <Package className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">{inStock.length}</p>
                <p className="text-sm text-[#6B6B6B]">In Stock</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alerts */}
      {(outOfStock.length > 0 || lowStock.length > 0) && (
        <Card className="bg-red-50 border-red-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg text-red-800 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {outOfStock.slice(0, 3).map(p => (
                <div key={p.id} className="flex items-center justify-between bg-white p-3 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded overflow-hidden">
                      {p.image_url && <img src={p.image_url} alt="" className="w-full h-full object-contain" />}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{p.name}</p>
                      <p className="text-xs text-red-600">Out of stock</p>
                    </div>
                  </div>
                  <Button size="sm" onClick={() => setRestockProduct(p)} className="bg-[#003A70]">
                    Restock
                  </Button>
                </div>
              ))}
              {lowStock.slice(0, 3).map(p => (
                <div key={p.id} className="flex items-center justify-between bg-white p-3 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded overflow-hidden">
                      {p.image_url && <img src={p.image_url} alt="" className="w-full h-full object-contain" />}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{p.name}</p>
                      <p className="text-xs text-yellow-600">Only {p.stock_quantity} left</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setRestockProduct(p)}>
                    Restock
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card className="bg-white">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B6B6B]" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              {[
                { value: 'all', label: 'All' },
                { value: 'out', label: 'Out of Stock' },
                { value: 'low', label: 'Low Stock' },
                { value: 'in', label: 'In Stock' },
              ].map(f => (
                <Button
                  key={f.value}
                  variant={filterStock === f.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterStock(f.value)}
                  className={filterStock === f.value ? 'bg-[#003A70]' : ''}
                >
                  {f.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card className="bg-white">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6B6B6B]">Product</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6B6B6B]">SKU</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-[#6B6B6B]">Stock</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-[#6B6B6B]">Status</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-[#6B6B6B]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#003A70]" />
                    </td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#6B6B6B]">No products found</td>
                  </tr>
                ) : filteredProducts.map((product) => {
                  const stock = product.stock_quantity || 0;
                  const stockStatus = stock === 0 ? 'out' : stock < 10 ? 'low' : 'in';
                  return (
                    <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden">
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
                      <td className="py-3 px-4 text-sm font-mono text-[#6B6B6B]">{product.sku || '-'}</td>
                      <td className="py-3 px-4 text-center font-medium">{stock}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          stockStatus === 'out' ? 'bg-red-100 text-red-800' :
                          stockStatus === 'low' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {stockStatus === 'out' ? 'Out of Stock' : stockStatus === 'low' ? 'Low Stock' : 'In Stock'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button size="sm" variant="outline" onClick={() => setRestockProduct(product)}>
                          Update Stock
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Restock Dialog */}
      <Dialog open={!!restockProduct} onOpenChange={() => { setRestockProduct(null); setRestockQty(''); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Update Stock</DialogTitle>
          </DialogHeader>
          {restockProduct && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-12 h-12 bg-white rounded overflow-hidden">
                  {restockProduct.image_url && <img src={restockProduct.image_url} alt="" className="w-full h-full object-contain" />}
                </div>
                <div>
                  <p className="font-medium text-sm">{restockProduct.name}</p>
                  <p className="text-xs text-[#6B6B6B]">Current stock: {restockProduct.stock_quantity || 0}</p>
                </div>
              </div>
              <div>
                <Label>Add Quantity</Label>
                <Input
                  type="number"
                  value={restockQty}
                  onChange={(e) => setRestockQty(e.target.value)}
                  placeholder="Enter quantity to add"
                  className="mt-1"
                />
              </div>
              {restockQty && (
                <p className="text-sm text-[#6B6B6B]">
                  New stock will be: <span className="font-medium text-[#003A70]">{(restockProduct.stock_quantity || 0) + parseInt(restockQty || 0)}</span>
                </p>
              )}
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => { setRestockProduct(null); setRestockQty(''); }}>
                  Cancel
                </Button>
                <Button 
                  className="flex-1 bg-[#003A70]" 
                  onClick={handleRestock}
                  disabled={!restockQty || updateStockMutation.isPending}
                >
                  {updateStockMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}