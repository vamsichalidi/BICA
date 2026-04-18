import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { 
  Package, AlertCircle, ShoppingCart, TrendingUp, 
  ArrowRight, Loader2, DollarSign, Users, Eye, Car, Bike, Wrench, Tag
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AdminLayout from '@/components/admin/AdminLayout';

export default function AdminDashboard() {
  const [vehicleMode, setVehicleMode] = useState(localStorage.getItem('vehicleMode') || 'car');

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['adminProducts', vehicleMode],
    queryFn: async () => {
      const allProducts = await base44.entities.Product.list();
      return allProducts;
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['adminCategories', vehicleMode],
    queryFn: async () => {
      const allCategories = await base44.entities.Category.list();
      return allCategories.filter(c => c.vehicle_type === vehicleMode);
    },
  });

  const { data: unifiedOrders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['adminUnifiedOrders'],
    queryFn: () => base44.entities.UnifiedOrder.list('-created_date', 50),
  });

  // Fetch customers to resolve names
  const { data: customers = [] } = useQuery({
    queryKey: ['adminCustomers'],
    queryFn: () => base44.entities.Customer.list('-created_date', 200),
    enabled: unifiedOrders.length > 0,
  });

  const isLoading = productsLoading || ordersLoading;

  // Filter products by vehicle mode
  const filteredProducts = products.filter(p => {
    if (!p.category_id) return false;
    const category = categories.find(c => c.id === p.category_id);
    return category && category.vehicle_type === vehicleMode;
  });

  // Calculate metrics
  const totalProducts = filteredProducts.length;
  const activeProducts = filteredProducts.filter(p => p.is_active).length;
  const lowStockProducts = filteredProducts.filter(p => (p.stock_quantity || 0) < 5);
  const outOfStockProducts = filteredProducts.filter(p => (p.stock_quantity || 0) === 0);
  const customerMap = Object.fromEntries(customers.map(c => [c.id, c]));

  // Filter orders by vehicle mode; fall back to 'car' for old orders without vehicle_type
  const filteredOrders = unifiedOrders.filter(o => {
    const vt = o.vehicle_type || 'car';
    return vt === vehicleMode;
  });

  const totalRevenue = filteredOrders
    .filter(o => o.orderStatus !== 'cancelled')
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const pendingOrders = filteredOrders.filter(o =>
    o.orderStatus === 'created' || o.orderStatus === 'booked'
  ).length;



  return (
    <AdminLayout currentPage="AdminDashboard">
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
        </div>
      ) : (
        <>
          <header className="bg-white border-b border-gray-200 p-6 lg:p-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1A1A]">Dashboard</h1>
                <p className="text-[#6B6B6B] text-sm mt-1">Overview of your store</p>
              </div>
              <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => {
  setVehicleMode('car');
  localStorage.setItem('vehicleMode', 'car');
}}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
                    vehicleMode === 'car'
                      ? 'bg-[#003A70] text-white shadow-sm'
                      : 'text-[#6B6B6B] hover:text-[#1A1A1A]'
                  }`}
                >
                  <Car className="w-4 h-4" />
                  CAR
                </button>
                <button
                  onClick={() => {
  setVehicleMode('bike');
  localStorage.setItem('vehicleMode', 'bike');
}}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
                    vehicleMode === 'bike'
                      ? 'bg-[#003A70] text-white shadow-sm'
                      : 'text-[#6B6B6B] hover:text-[#1A1A1A]'
                  }`}
                >
                  <Bike className="w-4 h-4" />
                  BIKE
                </button>
              </div>
            </div>
          </header>

          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6">
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-l-4 border-l-[#003A70]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-[#6B6B6B]">Total Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-[#1A1A1A]">{totalProducts}</p>
                  <p className="text-xs text-[#6B6B6B] mt-1">{activeProducts} active</p>
                </div>
                <Package className="w-10 h-10 text-[#003A70] opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-[#6B6B6B]">Low Stock Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-yellow-600">{lowStockProducts.length}</p>
                  <p className="text-xs text-[#6B6B6B] mt-1">Below 5 units</p>
                </div>
                <AlertCircle className="w-10 h-10 text-yellow-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-[#6B6B6B]">Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-green-600">₹{totalRevenue.toFixed(0)}</p>
                  <p className="text-xs text-[#6B6B6B] mt-1">{filteredOrders.length} orders</p>
                </div>
                <DollarSign className="w-10 h-10 text-green-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-[#6B6B6B]">Pending Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-3xl font-bold text-purple-600">{pendingOrders}</p>
                  <p className="text-xs text-[#6B6B6B] mt-1">Need attention</p>
                </div>
                <ShoppingCart className="w-10 h-10 text-purple-500 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Low Stock Alert */}
        {lowStockProducts.length > 0 && (
          <Card className="border-l-4 border-l-red-500">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                Stock Alerts ({lowStockProducts.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {lowStockProducts.slice(0, 5).map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      {product.image_url ? (
                        <img src={product.image_url} alt="" className="w-12 h-12 object-contain rounded" />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                          <Package className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-[#1A1A1A]">{product.name}</p>
                        <p className="text-xs text-[#6B6B6B]">{product.product_code}</p>
                      </div>
                    </div>
                    <Badge className="bg-red-100 text-red-700">
                      {product.stock_quantity || 0} left
                    </Badge>
                  </div>
                ))}
                {lowStockProducts.length > 5 && (
                  <Link to={createPageUrl('AdminProducts')} className="block text-center text-sm text-[#003A70] font-medium hover:underline py-2">
                    View all {lowStockProducts.length} items
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Orders — from UnifiedOrder (frontend booking flow) */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#003A70]" />
              Recent Orders
            </CardTitle>
            <Link to={createPageUrl('AdminServiceOrders')} className="text-sm text-[#003A70] font-medium hover:underline">
              View All
            </Link>
          </CardHeader>
          <CardContent>
            {filteredOrders.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingCart className="w-12 h-12 text-[#6B6B6B] mx-auto mb-3 opacity-30" />
                <p className="text-[#6B6B6B]">No {vehicleMode} orders yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-left">
                      <th className="pb-3 pr-4 font-semibold text-[#6B6B6B]">Order No</th>
                      <th className="pb-3 pr-4 font-semibold text-[#6B6B6B]">Date</th>
                      <th className="pb-3 pr-4 font-semibold text-[#6B6B6B]">Customer</th>
                      <th className="pb-3 pr-4 font-semibold text-[#6B6B6B]">Total</th>
                      <th className="pb-3 pr-4 font-semibold text-[#6B6B6B]">Payment</th>
                      <th className="pb-3 font-semibold text-[#6B6B6B]">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.slice(0, 10).map((o) => {
                      const cust = customerMap[o.customerId];
                      return (
                        <tr key={o.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 pr-4 font-mono text-xs font-bold text-[#003A70]">{o.orderNo}</td>
                          <td className="py-3 pr-4 text-xs text-[#6B6B6B]">
                            {new Date(o.created_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
                          </td>
                          <td className="py-3 pr-4 text-xs text-[#1A1A1A]">
                            {cust ? `${cust.fullName}${cust.phone ? ' · ' + cust.phone : ''}` : o.customerId?.slice(-8)}
                          </td>
                          <td className="py-3 pr-4 font-bold text-[#003A70]">₹{(o.totalAmount || 0).toLocaleString('en-IN')}</td>
                          <td className="py-3 pr-4">
                            <Badge className={
                              o.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                              o.paymentStatus === 'failed' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }>{o.paymentStatus}</Badge>
                          </td>
                          <td className="py-3">
                            <Badge className={
                              o.orderStatus === 'completed' ? 'bg-green-100 text-green-800' :
                              o.orderStatus === 'cancelled' ? 'bg-red-100 text-red-800' :
                              o.orderStatus === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                              o.orderStatus === 'booked' ? 'bg-purple-100 text-purple-800' :
                              'bg-gray-100 text-gray-700'
                            }>{o.orderStatus}</Badge>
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

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link to={createPageUrl('AdminProductFormWizard')} className="block">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer bg-gradient-to-br from-[#003A70] to-[#0052a3] text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Add New Product</h3>
                    <p className="text-sm text-white/80">Create a new product listing</p>
                  </div>
                  <ArrowRight className="w-8 h-8 opacity-50" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl('AdminProducts')} className="block">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg mb-1 text-[#1A1A1A]">Manage Products</h3>
                    <p className="text-sm text-[#6B6B6B]">View and edit all products</p>
                  </div>
                  <ArrowRight className="w-8 h-8 text-[#6B6B6B] opacity-30" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl('AdminCoupons')} className="block">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg mb-1 text-[#1A1A1A]">Employee Coupons</h3>
                    <p className="text-sm text-[#6B6B6B]">Generate & manage coupon codes</p>
                  </div>
                  <Tag className="w-8 h-8 text-[#6B6B6B] opacity-30" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}