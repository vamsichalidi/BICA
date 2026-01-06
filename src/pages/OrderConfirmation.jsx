import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, Package, Truck, MapPin, Calendar, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function OrderConfirmation() {
  const urlParams = new URLSearchParams(window.location.search);
  const orderNumber = urlParams.get('order');

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderNumber],
    queryFn: async () => {
      const orders = await base44.entities.Order.filter({ order_number: orderNumber });
      return orders[0];
    },
    enabled: !!orderNumber,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      {/* Success Header */}
      <div className="bg-[#003A70] px-4 py-8 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-green-500 flex items-center justify-center mb-4">
          <CheckCircle2 className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Order Confirmed!</h1>
        <p className="text-white/80">Thank you for your order</p>
        <p className="text-[#FFD100] font-mono font-bold text-lg mt-2">
          {orderNumber || 'BICA-XXXXX'}
        </p>
      </div>

      <div className="px-4 py-5 space-y-4">
        {/* Order Status */}
        <div className="bg-white rounded-xl p-4">
          <h2 className="font-semibold text-[#1A1A1A] mb-4">Order Status</h2>
          <div className="flex items-center justify-between">
            <div className="flex flex-col items-center flex-1">
              <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs text-[#1A1A1A] mt-2">Confirmed</span>
            </div>
            <div className="flex-1 h-0.5 bg-green-500" />
            <div className="flex flex-col items-center flex-1">
              <div className="w-10 h-10 rounded-full bg-[#F4F4F4] flex items-center justify-center">
                <Package className="w-5 h-5 text-[#6B6B6B]" />
              </div>
              <span className="text-xs text-[#6B6B6B] mt-2">Processing</span>
            </div>
            <div className="flex-1 h-0.5 bg-[#F4F4F4]" />
            <div className="flex flex-col items-center flex-1">
              <div className="w-10 h-10 rounded-full bg-[#F4F4F4] flex items-center justify-center">
                <Truck className="w-5 h-5 text-[#6B6B6B]" />
              </div>
              <span className="text-xs text-[#6B6B6B] mt-2">Shipped</span>
            </div>
            <div className="flex-1 h-0.5 bg-[#F4F4F4]" />
            <div className="flex flex-col items-center flex-1">
              <div className="w-10 h-10 rounded-full bg-[#F4F4F4] flex items-center justify-center">
                <MapPin className="w-5 h-5 text-[#6B6B6B]" />
              </div>
              <span className="text-xs text-[#6B6B6B] mt-2">Delivered</span>
            </div>
          </div>
        </div>

        {/* Delivery Info */}
        {order && (
          <>
            <div className="bg-white rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="w-5 h-5 text-[#003A70]" />
                <h3 className="font-semibold text-[#1A1A1A]">Estimated Delivery</h3>
              </div>
              <p className="text-lg font-bold text-[#003A70]">
                {order.estimated_delivery ? new Date(order.estimated_delivery).toLocaleDateString('en-GB', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long'
                }) : 'Within 3-5 business days'}
              </p>
            </div>

            <div className="bg-white rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="w-5 h-5 text-[#003A70]" />
                <h3 className="font-semibold text-[#1A1A1A]">Delivery Address</h3>
              </div>
              <p className="text-sm text-[#6B6B6B]">
                {order.shipping_address?.full_name}<br />
                {order.shipping_address?.address_line1}<br />
                {order.shipping_address?.address_line2 && <>{order.shipping_address.address_line2}<br /></>}
                {order.shipping_address?.city}, {order.shipping_address?.postcode}
              </p>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-xl p-4">
              <h3 className="font-semibold text-[#1A1A1A] mb-3">Order Items</h3>
              <div className="space-y-3">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#F4F4F4] rounded-lg overflow-hidden shrink-0">
                      {item.product_image && (
                        <img src={item.product_image} alt="" className="w-full h-full object-contain p-1" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#1A1A1A] truncate">{item.product_name}</p>
                      <p className="text-xs text-[#6B6B6B]">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-semibold text-[#1A1A1A]">
                      ₹{(item.price * item.quantity).toFixed(0)}
                    </span>
                  </div>
                ))}
              </div>
              
              <div className="border-t mt-4 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[#6B6B6B]">Subtotal</span>
                  <span className="text-[#1A1A1A]">₹{order.subtotal?.toFixed(0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#6B6B6B]">Delivery</span>
                  <span className={order.shipping_cost === 0 ? 'text-green-600' : 'text-[#1A1A1A]'}>
                    {order.shipping_cost === 0 ? 'FREE' : `₹${order.shipping_cost?.toFixed(0)}`}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t">
                  <span className="font-semibold text-[#1A1A1A]">Total Paid</span>
                  <span className="font-bold text-lg text-[#003A70]">₹{order.total?.toFixed(0)}</span>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          <Link to={createPageUrl('Orders')}>
            <Button className="w-full h-12 bg-[#003A70] hover:bg-[#002855] text-white font-semibold rounded-lg">
              View My Orders
            </Button>
          </Link>
          <Link to={createPageUrl('Home')}>
            <Button variant="outline" className="w-full h-12 border-[#003A70] text-[#003A70] font-semibold rounded-lg">
              Continue Shopping
            </Button>
          </Link>
        </div>

        {/* Support */}
        <div className="bg-[#FFD100]/20 rounded-xl p-4 text-center">
          <p className="text-sm text-[#003A70]">
            Need help? <Link to={createPageUrl('Support')} className="font-semibold underline">Contact Support</Link>
          </p>
        </div>
      </div>
    </div>
  );
}