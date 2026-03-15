import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Package, Loader2, ChevronDown, Eye, MapPin, Phone, Mail, Car, CheckCircle, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import AdminLayout from '@/components/admin/AdminLayout';
import { useAdminOrderRefresh } from '@/components/admin/useAdminOrderRefresh.jsx';

const statusConfig = {
  pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
  confirmed: { color: 'bg-blue-100 text-blue-800', label: 'Confirmed' },
  processing: { color: 'bg-blue-100 text-blue-800', label: 'Processing' },
  shipped: { color: 'bg-purple-100 text-purple-800', label: 'Shipped' },
  delivered: { color: 'bg-green-100 text-green-800', label: 'Delivered' },
  cancelled: { color: 'bg-red-100 text-red-800', label: 'Cancelled' },
};

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['adminOrders'],
    queryFn: () => base44.entities.Order.list('-created_date'),
  });

  // Auto-refresh every 60 seconds and detect new orders
  const { newOrderIds, unreadCount } = useAdminOrderRefresh(['adminOrders'], 'Order');

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.Order.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });

  const filteredOrders = statusFilter === 'all' 
    ? orders 
    : orders.filter(o => o.status === statusFilter);

  return (
    <AdminLayout currentPage="AdminOrders">
      <header className="bg-white border-b border-gray-200 p-6 lg:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1A1A]">Orders</h1>
            <p className="text-[#6B6B6B] text-sm mt-1">{orders.length} total orders</p>
          </div>
          {unreadCount > 0 && (
            <div className="bg-green-100 border-2 border-green-300 text-green-700 px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2">
              <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></span>
              {unreadCount} new {unreadCount === 1 ? 'order' : 'orders'}
            </div>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6">
        {/* Filter */}
        <div className="bg-white rounded-xl p-4 mb-6 shadow-sm">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-64 h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="shipped">Shipped</SelectItem>
              <SelectItem value="delivered">Delivered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <Package className="w-16 h-16 text-[#6B6B6B] mx-auto mb-4 opacity-30" />
            <p className="text-[#6B6B6B]">No orders found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const status = statusConfig[order.status] || statusConfig.pending;
              return (
                <div key={order.id} className={`bg-white rounded-xl p-4 lg:p-6 transition-all ${
                  newOrderIds.has(order.id)
                    ? 'shadow-lg bg-yellow-50 border-2 border-yellow-300'
                    : 'shadow-sm hover:shadow-md'
                }`}>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <p className="font-mono font-bold text-[#003A70] text-lg">{order.order_number}</p>
                        <Badge className={status.color}>{status.label}</Badge>
                        {order.is_service_combo && (
                          <Badge className="bg-[#FFD100] text-[#003A70]">
                            <Wrench className="w-3 h-3 mr-1" />
                            Service Combo
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-[#6B6B6B]">
                        {new Date(order.created_date).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                      <p className="text-sm text-[#1A1A1A] mt-2">
                        <strong>{order.items?.length || 0} items</strong> • Total: <strong>₹{order.total?.toFixed(0)}</strong>
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <Select
                        value={order.status}
                        onValueChange={(v) => updateStatusMutation.mutate({ id: order.id, status: v })}
                      >
                        <SelectTrigger className="w-40 h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="shipped">Shipped</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="outline" onClick={() => setSelectedOrder(order)} className="h-9">
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              Order {selectedOrder?.order_number}
              <Badge className={statusConfig[selectedOrder?.status]?.color}>
                {statusConfig[selectedOrder?.status]?.label}
              </Badge>
            </DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6 py-4">
              {/* Service Booking Details (Service Combo) */}
              {selectedOrder.is_service_combo && (
                <div>
                  <h3 className="font-semibold text-[#1A1A1A] mb-3 flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-[#003A70]" />
                    Service Booking Details
                  </h3>
                  <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-lg p-4 border-2 border-[#FFD100]">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-[#6B6B6B]">Service Method</span>
                        <Badge className={selectedOrder.service_method === 'garage' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}>
                          {selectedOrder.service_method === 'garage' ? 'Nearby Garage' : 'Home Service'}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-[#6B6B6B]">Service Fee</span>
                        <span className="font-semibold text-[#1A1A1A]">
                          {selectedOrder.service_method === 'garage' ? 'FREE' : `₹${selectedOrder.shipping_cost?.toFixed(0)}`}
                        </span>
                      </div>
                      {selectedOrder.booking_date && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-[#6B6B6B]">Booked Date</span>
                          <span className="font-semibold text-[#1A1A1A]">
                            {new Date(selectedOrder.booking_date).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                      )}
                      {selectedOrder.booking_time_slot && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-[#6B6B6B]">Time Slot</span>
                          <span className="font-semibold text-[#1A1A1A]">{selectedOrder.booking_time_slot}</span>
                        </div>
                      )}
                      {selectedOrder.service_method === 'garage' && selectedOrder.selected_garage_id && (
                        <div className="pt-2 border-t border-yellow-200">
                          <span className="text-xs text-[#6B6B6B]">Selected Garage ID</span>
                          <p className="font-medium text-sm text-[#1A1A1A]">{selectedOrder.selected_garage_id}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Vehicle Details (Service Combo) */}
              {selectedOrder.is_service_combo && selectedOrder.vehicle_details && (
                <div>
                  <h3 className="font-semibold text-[#1A1A1A] mb-3 flex items-center gap-2">
                    <Car className="w-5 h-5 text-[#003A70]" />
                    Vehicle Details
                  </h3>
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border-2 border-[#003A70]">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="text-[#6B6B6B] text-xs">Make & Model</span>
                        <p className="font-semibold text-[#1A1A1A]">
                          {selectedOrder.vehicle_details.make} {selectedOrder.vehicle_details.model}
                        </p>
                      </div>
                      <div>
                        <span className="text-[#6B6B6B] text-xs">Year</span>
                        <p className="font-semibold text-[#1A1A1A]">{selectedOrder.vehicle_details.year}</p>
                      </div>
                      <div>
                        <span className="text-[#6B6B6B] text-xs">Engine</span>
                        <p className="font-semibold text-[#1A1A1A]">
                          {selectedOrder.vehicle_details.engine} {selectedOrder.vehicle_details.fuel_type}
                        </p>
                      </div>
                      {selectedOrder.vehicle_details.registration && (
                        <div>
                          <span className="text-[#6B6B6B] text-xs">Registration</span>
                          <p className="font-semibold text-[#1A1A1A]">{selectedOrder.vehicle_details.registration}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Recommended Parts (Service Combo) */}
              {selectedOrder.is_service_combo && selectedOrder.recommended_parts?.length > 0 && (
                <div>
                  <h3 className="font-semibold text-[#1A1A1A] mb-3 flex items-center gap-2">
                    <Package className="w-5 h-5 text-green-600" />
                    Required Parts for Service
                  </h3>
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
                    <div className="space-y-3">
                      {selectedOrder.recommended_parts.map((part, idx) => (
                        <div key={idx} className="bg-white rounded-lg p-3 border border-green-200">
                          <div className="flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <h4 className="font-semibold text-sm text-[#1A1A1A]">{part.part_name}</h4>
                                <Badge variant="outline" className="text-xs">Qty: {part.quantity}</Badge>
                              </div>
                              <p className="text-xs text-[#6B6B6B] mb-1">{part.specification}</p>
                              <p className="text-xs text-[#003A70] font-medium">Code: {part.part_code}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 p-2 bg-green-100 rounded-lg">
                      <p className="text-xs text-green-800 font-medium text-center">
                        ✓ Prepare these parts before service appointment
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Items */}
              <div>
                <h3 className="font-semibold text-[#1A1A1A] mb-3">Order Items</h3>
                <div className="space-y-2">
                  {selectedOrder.items?.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-[#F4F4F4] rounded-lg">
                      <img src={item.product_image} alt="" className="w-16 h-16 object-contain rounded" />
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.product_name}</p>
                        <p className="text-xs text-[#6B6B6B]">Qty: {item.quantity} × ₹{item.price}</p>
                      </div>
                      <p className="font-semibold">₹{(item.quantity * item.price).toFixed(0)}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping Address / Service Location */}
              {selectedOrder.shipping_address && (
                <div>
                  <h3 className="font-semibold text-[#1A1A1A] mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {selectedOrder.is_service_combo && selectedOrder.service_method === 'home' ? 'Service Location' : 'Shipping Address'}
                  </h3>
                  <div className="bg-[#F4F4F4] rounded-lg p-4 text-sm">
                    <p className="font-medium">{selectedOrder.shipping_address.full_name}</p>
                    <p className="text-[#6B6B6B] mt-1">{selectedOrder.shipping_address.address_line1}</p>
                    {selectedOrder.shipping_address.address_line2 && (
                      <p className="text-[#6B6B6B]">{selectedOrder.shipping_address.address_line2}</p>
                    )}
                    <p className="text-[#6B6B6B]">{selectedOrder.shipping_address.city} - {selectedOrder.shipping_address.postcode}</p>
                    <p className="text-[#6B6B6B] mt-2 flex items-center gap-2">
                      <Phone className="w-3 h-3" />
                      {selectedOrder.shipping_address.phone}
                    </p>
                  </div>
                </div>
              )}

              {/* Pricing */}
              <div>
                <h3 className="font-semibold text-[#1A1A1A] mb-3">Order Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#6B6B6B]">Subtotal</span>
                    <span>₹{selectedOrder.subtotal?.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B6B6B]">
                      {selectedOrder.is_service_combo ? 'Service Fee' : 'Shipping'}
                    </span>
                    <span className={selectedOrder.shipping_cost === 0 ? 'text-green-600 font-semibold' : ''}>
                      {selectedOrder.shipping_cost === 0 ? 'FREE' : `₹${selectedOrder.shipping_cost?.toFixed(0)}`}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-2 border-t">
                    <span>Total</span>
                    <span className="text-[#003A70]">₹{selectedOrder.total?.toFixed(0)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}