import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Package, Clock, Truck, CheckCircle2, XCircle, Loader2, MapPin, Phone, Copy, ChevronRight } from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const statusConfig = {
  pending: { icon: Clock, color: 'bg-yellow-100 text-yellow-800', label: 'Pending', step: 0 },
  confirmed: { icon: Package, color: 'bg-blue-100 text-blue-800', label: 'Confirmed', step: 1 },
  processing: { icon: Package, color: 'bg-blue-100 text-blue-800', label: 'Processing', step: 2 },
  shipped: { icon: Truck, color: 'bg-purple-100 text-purple-800', label: 'Shipped', step: 3 },
  delivered: { icon: CheckCircle2, color: 'bg-green-100 text-green-800', label: 'Delivered', step: 4 },
  cancelled: { icon: XCircle, color: 'bg-red-100 text-red-800', label: 'Cancelled', step: -1 },
};

const trackingSteps = [
  { key: 'confirmed', label: 'Order Confirmed', description: 'Your order has been placed' },
  { key: 'processing', label: 'Processing', description: 'We are preparing your order' },
  { key: 'shipped', label: 'Shipped', description: 'Your order is on the way' },
  { key: 'delivered', label: 'Delivered', description: 'Order delivered successfully' },
];

export default function OrderDetails() {
  const urlParams = new URLSearchParams(window.location.search);
  const orderNumber = urlParams.get('order');

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['order', orderNumber],
    queryFn: () => base44.entities.Order.filter({ order_number: orderNumber }),
    enabled: !!orderNumber,
  });

  const order = orders[0];
  const status = order ? (statusConfig[order.status] || statusConfig.pending) : statusConfig.pending;
  const currentStep = status.step;

  const copyOrderNumber = () => {
    navigator.clipboard.writeText(orderNumber);
    toast.success('Order number copied!');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Order Details" showBack={true} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Order Details" showBack={true} />
        <div className="flex flex-col items-center justify-center px-4 py-20">
          <Package className="w-16 h-16 text-[#6B6B6B] mb-4" />
          <h2 className="text-lg font-semibold text-[#1A1A1A] mb-2">Order not found</h2>
          <p className="text-sm text-[#6B6B6B] text-center">
            We couldn't find this order
          </p>
        </div>
      </div>
    );
  }

  const StatusIcon = status.icon;

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Order Details" showBack={true} />

      <div className="px-4 py-5 space-y-4">
        {/* Order Header */}
        <div className="bg-white rounded-xl p-4">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-mono font-bold text-[#003A70]">{order.order_number}</p>
                <button onClick={copyOrderNumber} className="p-1 hover:bg-gray-100 rounded">
                  <Copy className="w-4 h-4 text-[#6B6B6B]" />
                </button>
              </div>
              <p className="text-xs text-[#6B6B6B] mt-1">
                Placed on {new Date(order.created_date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </p>
            </div>
            <Badge className={`${status.color} flex items-center gap-1`}>
              <StatusIcon className="w-3 h-3" />
              {status.label}
            </Badge>
          </div>

          {order.estimated_delivery && order.status !== 'delivered' && order.status !== 'cancelled' && (
            <div className="bg-[#F4F4F4] rounded-lg p-3 mt-3">
              <p className="text-xs text-[#6B6B6B]">Estimated Delivery</p>
              <p className="font-semibold text-[#1A1A1A]">
                {new Date(order.estimated_delivery).toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long'
                })}
              </p>
            </div>
          )}
        </div>

        {/* Order Tracking Timeline */}
        {order.status !== 'cancelled' && (
          <div className="bg-white rounded-xl p-4">
            <h3 className="font-semibold text-[#1A1A1A] mb-4">Order Tracking</h3>
            <div className="relative">
              {trackingSteps.map((step, index) => {
                const stepIndex = index + 1;
                const isCompleted = currentStep >= stepIndex;
                const isCurrent = currentStep === stepIndex;
                
                return (
                  <div key={step.key} className="flex gap-4 pb-6 last:pb-0">
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        isCompleted 
                          ? 'bg-green-500 text-white' 
                          : isCurrent 
                            ? 'bg-[#003A70] text-white' 
                            : 'bg-gray-200 text-gray-400'
                      }`}>
                        {isCompleted ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <span className="text-sm font-medium">{stepIndex}</span>
                        )}
                      </div>
                      {index < trackingSteps.length - 1 && (
                        <div className={`w-0.5 h-full min-h-[24px] ${
                          isCompleted ? 'bg-green-500' : 'bg-gray-200'
                        }`} />
                      )}
                    </div>
                    <div className="pt-1">
                      <p className={`font-medium ${
                        isCompleted || isCurrent ? 'text-[#1A1A1A]' : 'text-gray-400'
                      }`}>
                        {step.label}
                      </p>
                      <p className="text-xs text-[#6B6B6B] mt-0.5">{step.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Cancelled Order Notice */}
        {order.status === 'cancelled' && (
          <div className="bg-red-50 rounded-xl p-4 border border-red-200">
            <div className="flex items-center gap-3">
              <XCircle className="w-6 h-6 text-red-500" />
              <div>
                <p className="font-semibold text-red-800">Order Cancelled</p>
                <p className="text-sm text-red-600">This order has been cancelled</p>
              </div>
            </div>
          </div>
        )}

        {/* Items */}
        <div className="bg-white rounded-xl p-4">
          <h3 className="font-semibold text-[#1A1A1A] mb-3">Items ({order.items?.length || 0})</h3>
          <div className="space-y-3">
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 pb-3 border-b border-gray-100 last:border-0 last:pb-0">
                <div className="w-16 h-16 bg-[#F4F4F4] rounded-lg overflow-hidden shrink-0">
                  {item.product_image && (
                    <img src={item.product_image} alt={item.product_name} className="w-full h-full object-contain p-1" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[#1A1A1A] text-sm truncate">{item.product_name}</p>
                  <p className="text-xs text-[#6B6B6B]">Qty: {item.quantity}</p>
                </div>
                <p className="font-semibold text-[#1A1A1A]">₹{(item.price * item.quantity).toFixed(0)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Address */}
        {order.shipping_address && (
          <div className="bg-white rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-5 h-5 text-[#003A70]" />
              <h3 className="font-semibold text-[#1A1A1A]">Delivery Address</h3>
            </div>
            <div className="text-sm text-[#6B6B6B]">
              <p className="font-medium text-[#1A1A1A]">{order.shipping_address.full_name}</p>
              <p>{order.shipping_address.address_line1}</p>
              {order.shipping_address.address_line2 && <p>{order.shipping_address.address_line2}</p>}
              <p>{order.shipping_address.city}, {order.shipping_address.postcode}</p>
              {order.shipping_address.phone && (
                <p className="flex items-center gap-1 mt-2">
                  <Phone className="w-4 h-4" />
                  {order.shipping_address.phone}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Payment Summary */}
        <div className="bg-white rounded-xl p-4">
          <h3 className="font-semibold text-[#1A1A1A] mb-3">Payment Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">Subtotal</span>
              <span className="text-[#1A1A1A]">₹{order.subtotal?.toFixed(0) || '0'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">Shipping</span>
              <span className="text-[#1A1A1A]">
                {order.shipping_cost > 0 ? `₹${order.shipping_cost.toFixed(0)}` : 'Free'}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-100">
              <span className="font-semibold text-[#1A1A1A]">Total</span>
              <span className="font-bold text-[#003A70]">₹{order.total?.toFixed(0)}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Link to={createPageUrl('Support')}>
            <Button variant="outline" className="w-full h-12 border-[#003A70] text-[#003A70]">
              Need Help with this Order?
            </Button>
          </Link>
          <Link to={createPageUrl('Home')}>
            <Button className="w-full h-12 bg-[#003A70] hover:bg-[#002855] text-white">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}