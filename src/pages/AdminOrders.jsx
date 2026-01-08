import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { 
  Search, Eye, ChevronDown, Loader2, Clock, Package, Truck, 
  CheckCircle2, XCircle, MoreVertical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';

const statusConfig = {
  pending: { icon: Clock, color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
  confirmed: { icon: Package, color: 'bg-blue-100 text-blue-800', label: 'Confirmed' },
  processing: { icon: Package, color: 'bg-blue-100 text-blue-800', label: 'Processing' },
  shipped: { icon: Truck, color: 'bg-purple-100 text-purple-800', label: 'Shipped' },
  delivered: { icon: CheckCircle2, color: 'bg-green-100 text-green-800', label: 'Delivered' },
  cancelled: { icon: XCircle, color: 'bg-red-100 text-red-800', label: 'Cancelled' },
};

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => base44.entities.Order.list('-created_date'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Order.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Order status updated');
    },
  });

  const handleStatusChange = (orderId, newStatus) => {
    updateMutation.mutate({ id: orderId, data: { status: newStatus } });
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.order_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         o.shipping_address?.full_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout currentPage="AdminOrders">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-xl font-bold text-[#1A1A1A]">Orders</h2>
          <p className="text-sm text-[#6B6B6B]">{orders.length} total orders</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search by order number or customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {Object.entries(statusConfig).map(([key, val]) => (
                <SelectItem key={key} value={key}>{val.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Orders Table */}
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-[#6B6B6B]">No orders found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#F4F4F4] border-b">
                    <tr>
                      <th className="text-left px-4 py-3 text-sm font-medium text-[#6B6B6B]">Order</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-[#6B6B6B] hidden md:table-cell">Customer</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-[#6B6B6B] hidden sm:table-cell">Date</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-[#6B6B6B]">Total</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-[#6B6B6B]">Status</th>
                      <th className="text-right px-4 py-3 text-sm font-medium text-[#6B6B6B]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredOrders.map((order) => {
                      const status = statusConfig[order.status] || statusConfig.pending;
                      const StatusIcon = status.icon;
                      return (
                        <tr key={order.id} className="hover:bg-[#F4F4F4]/50">
                          <td className="px-4 py-3">
                            <p className="font-mono font-semibold text-[#003A70]">{order.order_number}</p>
                            <p className="text-xs text-[#6B6B6B]">{order.items?.length || 0} items</p>
                          </td>
                          <td className="px-4 py-3 hidden md:table-cell">
                            <p className="text-sm">{order.shipping_address?.full_name || '-'}</p>
                            <p className="text-xs text-[#6B6B6B]">{order.shipping_address?.city}</p>
                          </td>
                          <td className="px-4 py-3 text-sm text-[#6B6B6B] hidden sm:table-cell">
                            {new Date(order.created_date).toLocaleDateString('en-IN')}
                          </td>
                          <td className="px-4 py-3 font-semibold">₹{order.total?.toFixed(0)}</td>
                          <td className="px-4 py-3">
                            <Select 
                              value={order.status} 
                              onValueChange={(v) => handleStatusChange(order.id, v)}
                            >
                              <SelectTrigger className={`w-32 h-8 text-xs ${status.color} border-0`}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.entries(statusConfig).map(([key, val]) => (
                                  <SelectItem key={key} value={key}>{val.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => setSelectedOrder(order)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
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

        {/* Order Details Dialog */}
        <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Order {selectedOrder?.order_number}</DialogTitle>
            </DialogHeader>
            {selectedOrder && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-[#6B6B6B]">Date</p>
                    <p className="font-medium">
                      {new Date(selectedOrder.created_date).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#6B6B6B]">Status</p>
                    <Badge className={statusConfig[selectedOrder.status]?.color}>
                      {statusConfig[selectedOrder.status]?.label}
                    </Badge>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <p className="font-medium mb-2">Customer</p>
                  <p>{selectedOrder.shipping_address?.full_name}</p>
                  <p className="text-sm text-[#6B6B6B]">{selectedOrder.shipping_address?.address_line1}</p>
                  <p className="text-sm text-[#6B6B6B]">
                    {selectedOrder.shipping_address?.city}, {selectedOrder.shipping_address?.postcode}
                  </p>
                  <p className="text-sm text-[#6B6B6B]">{selectedOrder.shipping_address?.phone}</p>
                </div>

                <div className="border-t pt-4">
                  <p className="font-medium mb-2">Items</p>
                  <div className="space-y-2">
                    {selectedOrder.items?.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-2 bg-[#F4F4F4] rounded-lg">
                        <div className="w-10 h-10 bg-white rounded overflow-hidden">
                          {item.product_image && <img src={item.product_image} alt="" className="w-full h-full object-contain" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.product_name}</p>
                          <p className="text-xs text-[#6B6B6B]">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold">₹{(item.price * item.quantity).toFixed(0)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#6B6B6B]">Subtotal</span>
                    <span>₹{selectedOrder.subtotal?.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B6B6B]">Shipping</span>
                    <span>{selectedOrder.shipping_cost > 0 ? `₹${selectedOrder.shipping_cost}` : 'Free'}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t">
                    <span>Total</span>
                    <span className="text-[#003A70]">₹{selectedOrder.total?.toFixed(0)}</span>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}