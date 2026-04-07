import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import PullToRefresh from '@/components/ui/PullToRefresh';
import { base44 } from '@/api/base44Client';
import { Package, ChevronRight, Clock, Truck, CheckCircle2, XCircle, Loader2, Search } from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import { Badge } from '@/components/ui/badge';

const statusConfig = {
  pending: { icon: Clock, color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
  confirmed: { icon: Package, color: 'bg-blue-100 text-blue-800', label: 'Confirmed' },
  processing: { icon: Package, color: 'bg-blue-100 text-blue-800', label: 'Processing' },
  shipped: { icon: Truck, color: 'bg-purple-100 text-purple-800', label: 'Shipped' },
  delivered: { icon: CheckCircle2, color: 'bg-green-100 text-green-800', label: 'Delivered' },
  cancelled: { icon: XCircle, color: 'bg-red-100 text-red-800', label: 'Cancelled' },
};

export default function Orders() {
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState('');
  const [orderId, setOrderId] = useState('');
  const [guestResults, setGuestResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => base44.entities.Order.list('-created_date'),
  });

  const handleRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['orders'] });
  };

  const searchGuestOrders = async () => {
if (!phone.trim() && !orderId.trim()) return;

  setSearching(true);
  try {
    const ref = orderId.trim();
    const mobile = phone.trim();

    // Search normal orders
    const allOrders = await base44.entities.Order.list('-created_date');
    const matchedOrders = allOrders.filter((o) => {
      const idMatch = !ref || (
  o?.order_number === ref ||
  o?.orderNo === ref ||
  o?.id === ref
);

const phoneMatch = !mobile || (
  o?.phone === mobile ||
  o?.mobileNumber === mobile ||
  o?.shipping_address?.phone === mobile
);

return idMatch && phoneMatch;
    });

    // Search service bookings
    const allBookings = await base44.entities.Booking.list('-created_date');
    const matchedBookings = allBookings.filter((b) => {
      const idMatch = !ref || (
  b?.bookingRef === ref ||
  b?.bookingId === ref ||
  b?.id === ref ||
  String(b?.bookingRef || '').includes(ref) ||
  String(b?.id || '').includes(ref)
);

const phoneMatch = !mobile || (
  b?.mobileNumber === mobile ||
  b?.phone === mobile
);

return idMatch && phoneMatch;
    });

    setGuestResults([
      ...matchedOrders.map((o) => ({ ...o, resultType: 'order' })),
      ...matchedBookings.map((b) => ({ ...b, resultType: 'booking' })),
    ]);
  } catch (error) {
    console.error('Guest search failed:', error);
    setGuestResults([]);
  } finally {
    setSearching(false);
  }
};

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="My Orders" showBack={true} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="My Orders" showBack={true} />

        <div className="px-4 lg:px-6 py-5 max-w-2xl mx-auto">
          <div className="bg-white rounded-xl p-5 mb-6">
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-2">Track your order</h2>
            <p className="text-sm text-[#6B6B6B] mb-4">
              Enter your mobile number, booking/order ID, or both to track your order.
            </p>

            <div className="space-y-3">
              <input
                type="text"
                placeholder="Mobile number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-11 rounded-lg border border-gray-300 px-3 text-sm"
              />

              <input
                type="text"
                placeholder="Order ID / Booking ID"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-full h-11 rounded-lg border border-gray-300 px-3 text-sm"
              />

              <button
                onClick={searchGuestOrders}
                disabled={searching}
                className="w-full h-11 bg-[#003A70] text-white font-semibold rounded-lg flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {searching ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                Find My Order
              </button>
            </div>
          </div>

          {guestResults.length > 0 ? (
  <div className="space-y-4">
    {guestResults.map((item) => {
      const isBooking = item.resultType === 'booking';
      const status = statusConfig[item.status] || statusConfig.pending;
      const StatusIcon = status.icon;

      return (
        <div
          key={item.id}
          className="block bg-white rounded-xl p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="font-mono font-bold text-[#003A70]">
                {isBooking
                  ? (item.bookingRef || item.bookingId || item.id)
                  : item.order_number}
              </p>
              <p className="text-xs text-[#6B6B6B] mt-1">
                {new Date(item.created_date).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })}
              </p>
            </div>
            <Badge className={`${status.color} flex items-center gap-1`}>
              <StatusIcon className="w-3 h-3" />
              {status.label}
            </Badge>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <div>
             {isBooking ? (
  <>
    <p className="text-xs text-[#6B6B6B]">Service booking</p>

    <p className="text-sm font-semibold text-[#1A1A1A]">
      {item.comboName || item.serviceName || 'Booking'}
    </p>

    <p className="text-xs text-[#6B6B6B]">
      Vehicle: {item.vehicleType || '-'}
    </p>

    <p className="text-xs text-[#6B6B6B]">
      {item.selectedDate || '-'} {item.selectedTime ? `• ${item.selectedTime}` : ''}
    </p>

    <p className="font-bold text-[#1A1A1A]">
      ₹{Number(item.totalPrice || 0).toFixed(0)}
    </p>
  </>
) : (
                <>
                  <p className="text-xs text-[#6B6B6B]">{item.items?.length || 0} items</p>
                  <p className="font-bold text-[#1A1A1A]">
                    ₹{Number(item.total || 0).toFixed(0)}
                  </p>
                </>
              )}
            </div>
            <ChevronRight className="w-5 h-5 text-[#6B6B6B]" />
          </div>
        </div>
      );
    })}
  </div>
) : (
            <div className="flex flex-col items-center justify-center px-4 py-10">
              <div className="w-20 h-20 rounded-full bg-[#F4F4F4] flex items-center justify-center mb-4">
                <Package className="w-10 h-10 text-[#6B6B6B]" />
              </div>
              <h2 className="text-lg font-semibold text-[#1A1A1A] mb-2">No orders yet</h2>
              <p className="text-sm text-[#6B6B6B] text-center mb-6">
                When you place an order, it will appear here
              </p>
              <Link to={createPageUrl('Categories')}>
                <button className="px-6 py-3 bg-[#003A70] text-white font-semibold rounded-lg">
                  Start Shopping
                </button>
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="My Orders" showBack={true} />
      <PullToRefresh onRefresh={handleRefresh}>
      <div className="px-4 lg:px-6 py-5 space-y-4 max-w-4xl mx-auto">
        {orders.map((order) => {
          const status = statusConfig[order.status] || statusConfig.pending;
          const StatusIcon = status.icon;
          
          return (
            <Link
              key={order.id}
              to={createPageUrl('OrderConfirmation') + `?order=${order.order_number}`}
              className="block bg-white rounded-xl p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-mono font-bold text-[#003A70]">{order.order_number}</p>
                  <p className="text-xs text-[#6B6B6B] mt-1">
                    {new Date(order.created_date).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </p>
                </div>
                <Badge className={`${status.color} flex items-center gap-1`}>
                  <StatusIcon className="w-3 h-3" />
                  {status.label}
                </Badge>
              </div>

              <div className="flex items-center gap-2 mb-3">
                {order.items?.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="w-12 h-12 bg-[#F4F4F4] rounded-lg overflow-hidden">
                    {item.product_image && (
                      <img src={item.product_image} alt="" className="w-full h-full object-contain p-1" />
                    )}
                  </div>
                ))}
                {(order.items?.length || 0) > 3 && (
                  <div className="w-12 h-12 bg-[#F4F4F4] rounded-lg flex items-center justify-center">
                    <span className="text-xs font-medium text-[#6B6B6B]">
                      +{order.items.length - 3}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div>
                  <p className="text-xs text-[#6B6B6B]">{order.items?.length || 0} items</p>
                  <p className="font-bold text-[#1A1A1A]">₹{order.total?.toFixed(0)}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-[#6B6B6B]" />
              </div>
            </Link>
          );
        })}
      </div>
      </PullToRefresh>
    </div>
  );
}