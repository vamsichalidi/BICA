import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Download, Calendar, TrendingUp, IndianRupee, ShoppingCart, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import AdminLayout from '@/components/admin/AdminLayout';

const COLORS = ['#003A70', '#FFD100', '#4CAF50', '#FF5722', '#9C27B0', '#00BCD4'];

export default function AdminReports() {
  const [dateRange, setDateRange] = useState('30days');

  const { data: orders = [] } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => base44.entities.Order.list('-created_date'),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => base44.entities.Product.list(),
  });

  // Calculate metrics
  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalOrders = orders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const deliveredOrders = orders.filter(o => o.status === 'delivered').length;

  // Revenue by month (mock data for demo)
  const monthlyRevenue = [
    { month: 'Jan', revenue: 125000, orders: 45 },
    { month: 'Feb', revenue: 148000, orders: 52 },
    { month: 'Mar', revenue: 136000, orders: 48 },
    { month: 'Apr', revenue: 172000, orders: 61 },
    { month: 'May', revenue: 155000, orders: 55 },
    { month: 'Jun', revenue: 189000, orders: 67 },
  ];

  // Category sales (mock data)
  const categorySales = [
    { name: 'Brakes', value: 28, revenue: 156000 },
    { name: 'Batteries', value: 22, revenue: 124000 },
    { name: 'Engine Parts', value: 18, revenue: 98000 },
    { name: 'Service Combo', value: 15, revenue: 91000 },
    { name: 'Filters', value: 10, revenue: 45000 },
    { name: 'Others', value: 7, revenue: 32000 },
  ];

  // Top products (mock data)
  const topProducts = [
    { name: 'Premium Brake Pads Set', sales: 156, revenue: 71700 },
    { name: 'Car Battery 12V 60Ah', sales: 124, revenue: 86800 },
    { name: 'Full Service Combo Kit', sales: 98, revenue: 147000 },
    { name: 'Air Filter Premium', sales: 87, revenue: 21750 },
    { name: 'Engine Oil 5W-30 4L', sales: 76, revenue: 38000 },
  ];

  const handleExport = () => {
    const csvData = [
      ['Metric', 'Value'],
      ['Total Revenue', `₹${totalRevenue}`],
      ['Total Orders', totalOrders],
      ['Average Order Value', `₹${avgOrderValue.toFixed(0)}`],
      ['Delivered Orders', deliveredOrders],
    ];
    
    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bica-sales-report.csv';
    a.click();
  };

  return (
    <AdminLayout currentPage="AdminReports">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Reports & Analytics</h2>
            <p className="text-sm text-[#6B6B6B]">Sales performance and insights</p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-40">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7days">Last 7 days</SelectItem>
                <SelectItem value="30days">Last 30 days</SelectItem>
                <SelectItem value="90days">Last 90 days</SelectItem>
                <SelectItem value="year">This year</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleExport} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center">
                  <IndianRupee className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-[#6B6B6B]">Total Revenue</p>
                  <p className="text-xl font-bold">₹{totalRevenue.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500 flex items-center justify-center">
                  <ShoppingCart className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-[#6B6B6B]">Total Orders</p>
                  <p className="text-xl font-bold">{totalOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-[#6B6B6B]">Avg Order Value</p>
                  <p className="text-xl font-bold">₹{avgOrderValue.toFixed(0)}</p>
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
                  <p className="text-xs text-[#6B6B6B]">Delivered</p>
                  <p className="text-xl font-bold">{deliveredOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Revenue Trend */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Revenue Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                    <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                    <Line type="monotone" dataKey="revenue" stroke="#003A70" strokeWidth={2} dot={{ fill: '#003A70' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Category Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sales by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categorySales}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {categorySales.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `${v}%`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-2 mt-2 justify-center">
                {categorySales.map((item, idx) => (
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
          {/* Orders Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Orders by Month</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="orders" fill="#FFD100" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top Selling Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topProducts.map((product, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 bg-[#003A70] text-white text-xs rounded-full flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-medium truncate max-w-[180px]">{product.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-sm">₹{product.revenue.toLocaleString()}</p>
                      <p className="text-xs text-[#6B6B6B]">{product.sales} sales</p>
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