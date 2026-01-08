import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { 
  TrendingUp, ShoppingCart, Package, Users, IndianRupee, 
  ArrowUpRight, ArrowDownRight, Clock, Truck, CheckCircle2, XCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import AdminLayout from '@/components/admin/AdminLayout';

const COLORS = ['#003A70', '#FFD100', '#4CAF50', '#FF5722', '#9C27B0'];

export default function AdminDashboard() {
  const { data: orders = [] } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => base44.entities.Order.list('-created_date'),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => base44.entities.Product.list(),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list(),
  });

  // Calculate stats
  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'processing').length;
  const completedOrders = orders.filter(o => o.status === 'delivered').length;
  const cancelledOrders = orders.filter(o => o.status === 'cancelled').length;
  const shippedOrders = orders.filter(o => o.status === 'shipped').length;

  const stats = [
    { 
      label: 'Total Revenue', 
      value: `₹${totalRevenue.toLocaleString()}`, 
      icon: IndianRupee, 
      change: '+12.5%', 
      positive: true,
      color: 'bg-green-500'
    },
    { 
      label: 'Total Orders', 
      value: orders.length, 
      icon: ShoppingCart, 
      change: '+8.2%', 
      positive: true,
      color: 'bg-blue-500'
    },
    { 
      label: 'Active Orders', 
      value: pendingOrders + shippedOrders, 
      icon: Clock, 
      change: '+5.1%', 
      positive: true,
      color: 'bg-yellow-500'
    },
    { 
      label: 'Customers', 
      value: users.length, 
      icon: Users, 
      change: '+15.3%', 
      positive: true,
      color: 'bg-purple-500'
    },
  ];

  const orderStatusData = [
    { name: 'Pending', value: orders.filter(o => o.status === 'pending').length },
    { name: 'Processing', value: orders.filter(o => o.status === 'processing').length },
    { name: 'Shipped', value: shippedOrders },
    { name: 'Delivered', value: completedOrders },
    { name: 'Cancelled', value: cancelledOrders },
  ].filter(d => d.value > 0);

  const revenueByMonth = [
    { month: 'Jan', revenue: 45000 },
    { month: 'Feb', revenue: 52000 },
    { month: 'Mar', revenue: 48000 },
    { month: 'Apr', revenue: 61000 },
    { month: 'May', revenue: 55000 },
    { month: 'Jun', revenue: 67000 },
  ];

  const topCategories = [
    { name: 'Brakes', sales: 156, revenue: 89500 },
    { name: 'Batteries', sales: 124, revenue: 74200 },
    { name: 'Engine Parts', sales: 98, revenue: 65800 },
    { name: 'Filters', sales: 87, revenue: 23400 },
    { name: 'Service Combo', sales: 76, revenue: 91200 },
  ];

  const recentOrders = orders.slice(0, 5);

  return (
    <AdminLayout currentPage="AdminDashboard">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <Card key={idx} className="bg-white">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-[#6B6B6B]">{stat.label}</p>
                      <p className="text-2xl font-bold text-[#1A1A1A] mt-1">{stat.value}</p>
                      <div className={`flex items-center gap-1 mt-2 text-xs ${
                        stat.positive ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {stat.positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                        {stat.change} vs last month
                      </div>
                    </div>
                    <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Revenue Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueByMonth}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                    <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                    <Bar dataKey="revenue" fill="#003A70" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Order Status Pie */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={orderStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {orderStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-2 mt-2 justify-center">
                {orderStatusData.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1 text-xs">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentOrders.length === 0 ? (
                  <p className="text-sm text-[#6B6B6B] text-center py-4">No orders yet</p>
                ) : (
                  recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 bg-[#F4F4F4] rounded-lg">
                      <div>
                        <p className="font-mono font-semibold text-sm text-[#003A70]">{order.order_number}</p>
                        <p className="text-xs text-[#6B6B6B]">{order.items?.length || 0} items</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">₹{order.total?.toFixed(0)}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                          order.status === 'shipped' ? 'bg-purple-100 text-purple-700' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Top Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Top Selling Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topCategories.map((cat, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 bg-[#003A70] text-white text-xs rounded-full flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="font-medium">{cat.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">₹{cat.revenue.toLocaleString()}</p>
                      <p className="text-xs text-[#6B6B6B]">{cat.sales} sales</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}