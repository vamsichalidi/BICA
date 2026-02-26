import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, Loader2, Home, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function UnifiedOrderConfirmation() {
  const params = new URLSearchParams(window.location.search);
  const orderId = params.get('orderId');
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    Promise.all([
      base44.entities.UnifiedOrder.get(orderId),
      base44.entities.OrderItem.filter({ orderId })
    ])
      .then(([o, i]) => {
        setOrder(o);
        setItems(i);
      })
      .catch((e) => {
        console.error("Order confirmation load failed:", e);
        setOrder(null);
        setItems([]);
      })
      .finally(() => setLoading(false));
  }, [orderId]);

// 🔥 PURCHASE TRACKING
useEffect(() => {
  if (order) {
    window.trackEvent("purchase", {
      currency: "INR",
      value: order.grandTotal || order.total_amount || 0,
      transaction_id: order.id
    });
  }
}, [order]);

  if (loading) return (
    <div className="min-h-screen bg-[#F4F4F4] flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
    </div>
  );

  if (!order) return (
    <div className="min-h-screen bg-[#F4F4F4] flex items-center justify-center p-6">
      <p className="text-[#6B6B6B]">Order not found.</p>
    </div>
  );

  const serviceItems = items.filter(i => i.itemType === 'service_combo');
  const partItems = items.filter(i => i.itemType === 'part');

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <div className="bg-[#003A70] text-white px-4 pt-10 pb-16 text-center">
        <CheckCircle2 className="w-14 h-14 text-[#FFD100] mx-auto mb-3" />
        <h1 className="text-2xl font-bold">Order Placed!</h1>
        <p className="text-white/70 text-sm mt-1">{order.orderNo}</p>
      </div>

      <div className="max-w-lg mx-auto px-4 -mt-6 space-y-4 pb-10">
        {/* Summary Card */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="font-bold text-[#1A1A1A] mb-3">Order Summary</h2>

          {serviceItems.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-bold text-[#003A70] uppercase mb-2">Services</p>
              {serviceItems.map(i => (
                <div key={i.id} className="flex justify-between text-sm py-1.5 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium">{i.title}</p>
                    <p className="text-xs text-[#6B6B6B]">{i.serviceMode === 'home' ? '🏠 Home Service' : '🏢 Garage'}</p>
                  </div>
                  <span className="font-semibold text-[#003A70]">₹{(i.lineTotal || 0).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          )}

          {partItems.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-bold text-[#003A70] uppercase mb-2">Parts</p>
              {partItems.map(i => (
                <div key={i.id} className="flex justify-between text-sm py-1.5 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium">{i.title}</p>
                    <p className="text-xs text-[#6B6B6B]">Qty: {i.qty}{i.brand ? ` · ${i.brand}` : ''}</p>
                  </div>
                  <span className="font-semibold text-[#003A70]">₹{(i.lineTotal || 0).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-base">
            <span>Total Paid</span>
            <span className="text-[#003A70]">₹{(order.totalAmount || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="bg-[#FFD100]/20 border border-[#FFD100] rounded-2xl p-4 text-sm text-[#1A1A1A]">
          <p className="font-semibold mb-1">What's next?</p>
          <p className="text-[#6B6B6B]">Our team will contact you within 24 hours to confirm your service appointment and arrange part delivery.</p>
        </div>

        <div className="flex gap-3">
          <Link to={createPageUrl('Home')} className="flex-1">
            <Button variant="outline" className="w-full gap-2">
              <Home className="w-4 h-4" /> Home
            </Button>
          </Link>
          <Link to={createPageUrl('AllProducts')} className="flex-1">
            <Button className="w-full gap-2 bg-[#003A70] text-white hover:bg-[#002a55]">
              <Package className="w-4 h-4" /> Shop More
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}