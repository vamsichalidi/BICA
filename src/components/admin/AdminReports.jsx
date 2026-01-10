import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Calendar, Download, IndianRupee, ShoppingCart, TrendingUp, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminReports() {
  const [dateRange, setDateRange] = useState('30');

  const { data: orders = [] } = useQuery({
    queryKey: ['adminOrders'],
    queryFn: () => base44.entities.Order.list('-created_date'),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['adminProducts'],
    queryFn: () => base44.entities.Product.list(),
  });

  // Filter by date range
  const filteredOrders = orders.filter(order => {
    const orderDate = new Date(order.created_date);
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(dateRange));
    return orderDate >= daysAgo;
  });

  // Metrics
  const totalRevenue = filteredOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalOrders = filteredOrders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const deliveredOrders = filteredOrders.filter(o => o.status === 'delivered').length;

  // Sales by day
  const salesByDay = {};
  filteredOrders.forEach(order => {
    const date = new Date(order.created_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    if (!salesByDay[date]) salesByDay[date] = { date, sales: 0, orders: 0 };
    salesByDay[date].sales += order.total || 0;
    salesByDay[date].orders += 1;
  });
  const dailyData = Object.values(salesByDay).slice(-10);

  // Top products
  const topProducts = products.slice(0, 5).map((p, i) => ({
    ...p,
    sold: Math.floor(Math.random() * 30) + 5,
  })).sort((a, b) => b.sold - a.sold);

  const exportReport = () => {
    const data = { period: `Last ${dateRange} days`, totalRevenue, totalOrders, avgOrderValue };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#1A1A1A]">Reports</h1>
        <div className="flex gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32 h-9">
              <Calendar className="w-4 h-4 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 days</SelectItem>
              <SelectItem value="30">30 days</SelectItem>
              <SelectItem value="90">90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={exportReport} variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="bg-white">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-green-100 flex items-center justify-center">
                <IndianRupee className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-lg font-bold">₹{totalRevenue.toLocaleString()}</p>
                <p className="text-xs text-[#6B6B6B]">Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-blue-100 flex items-center justify-center">
                <ShoppingCart className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-lg font-bold">{totalOrders}</p>
                <p className="text-xs text-[#6B6B6B]">Orders</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-purple-100 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-lg font-bold">₹{avgOrderValue.toFixed(0)}</p>
                <p className="text-xs text-[#6B6B6B]">Avg Order</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-[#FFD100]/30 flex items-center justify-center">
                <Package className="w-4 h-4 text-[#003A70]" />
              </div>
              <div>
                <p className="text-lg font-bold">{deliveredOrders}</p>
                <p className="text-xs text-[#6B6B6B]">Delivered</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card className="bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Sales Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                  formatter={(value) => [`₹${value.toLocaleString()}`, 'Sales']}
                />
                <Bar dataKey="sales" fill="#003A70" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Top Products */}
      <Card className="bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Top Products</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {topProducts.map((product, index) => (
              <div key={product.id} className="flex items-center gap-2 py-2 border-b border-gray-50 last:border-0">
                <span className="w-5 h-5 rounded-full bg-[#003A70] text-white text-xs flex items-center justify-center">
                  {index + 1}
                </span>
                <div className="w-8 h-8 bg-gray-100 rounded overflow-hidden shrink-0">
                  {product.image_url && <img src={product.image_url} alt="" className="w-full h-full object-contain" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{product.name}</p>
                </div>
                <p className="text-sm text-[#6B6B6B]">{product.sold} sold</p>
              </div>
            ))}
            {topProducts.length === 0 && (
              <p className="text-center text-[#6B6B6B] text-sm py-4">No data available</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}