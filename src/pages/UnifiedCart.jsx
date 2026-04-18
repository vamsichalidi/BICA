import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useCartContext } from '@/components/cart/CartContext';
import PageContainer from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Minus, Home, Building2, Loader2, ShoppingCart, ArrowLeft } from 'lucide-react';
import CouponSection from '@/components/cart/CouponSection';
import { toast } from 'sonner';

function ServiceItem({ item, onRemove }) {
  const locationLine = () => {
    if (item.serviceMode === 'home') {
      if (item.homeAddressLine1) return `Home: ${item.homeAddressLine1}${item.homePincode ? ', ' + item.homePincode : ''}`;
    } else {
      if (item.garageLat && item.garageLng) return 'Garage: Current Location';
      if (item.garagePincode) return `Garage Pincode: ${item.garagePincode}`;
    }
    return null;
  };

  return (
    <div className="py-4 border-b border-gray-100 last:border-0">
      <div className="flex gap-3">
        <div className="w-10 h-10 rounded-full bg-[#003A70]/10 flex items-center justify-center shrink-0">
          {item.serviceMode === 'home' ? <Home className="w-5 h-5 text-[#003A70]" /> : <Building2 className="w-5 h-5 text-[#003A70]" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-[#1A1A1A] text-sm">{item.title}</p>
          {item.serviceDate && (
            <p className="text-xs text-[#6B6B6B] mt-0.5">
              📅 {item.serviceDate}{item.serviceSlot ? ` · ${item.serviceSlot}` : ''}
            </p>
          )}
          {locationLine() && (
            <p className="text-xs text-[#6B6B6B]">📍 {locationLine()}</p>
          )}
          {item.selectedAddons?.length > 0 && (
            <div className="mt-1 space-y-0.5">
              {item.selectedAddons.map((a, i) => (
                <p key={i} className="text-xs text-[#6B6B6B]">+ {a.title} · ₹{(a.lineTotal || 0).toLocaleString('en-IN')}</p>
              ))}
            </div>
          )}
        </div>
        <div className="text-right shrink-0">
          <p className="font-bold text-[#003A70]">₹{(item.lineTotal || 0).toLocaleString('en-IN')}</p>
          <button onClick={() => onRemove(item.id)} className="mt-1 text-[#6B6B6B] hover:text-red-500 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

import { DEFAULT_PRODUCT_IMAGE_URL } from '@/components/products/productImageUtils';

function PartItem({ item, onRemove, onQtyChange }) {
  const cartImg = item.imageUrl && !item.imageUrl.includes('via.placeholder.com') ? item.imageUrl : DEFAULT_PRODUCT_IMAGE_URL;
  return (
    <div className="flex gap-3 py-4 border-b border-gray-100 last:border-0">
      <img src={cartImg} alt={item.title} className="w-12 h-12 object-contain rounded-lg shrink-0 border bg-[#F4F4F4]" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-[#1A1A1A] text-sm leading-tight">{item.title}</p>
        {item.brand && <p className="text-xs text-[#6B6B6B]">{item.brand}</p>}
        {item.sku && <p className="text-xs text-[#6B6B6B]">SKU: {item.sku}</p>}
        <div className="flex items-center gap-2 mt-2">
          <button onClick={() => onQtyChange(item.id, (item.qty || 1) - 1, item.unitPrice)} className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100">
            <Minus className="w-3 h-3" />
          </button>
          <span className="text-sm font-semibold w-6 text-center">{item.qty || 1}</span>
          <button onClick={() => onQtyChange(item.id, (item.qty || 1) + 1, item.unitPrice)} className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100">
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>
      <div className="text-right shrink-0">
        <p className="font-bold text-[#003A70]">₹{(item.lineTotal || 0).toLocaleString('en-IN')}</p>
        <p className="text-xs text-[#6B6B6B]">₹{(item.unitPrice || 0).toLocaleString('en-IN')} each</p>
        <button onClick={() => onRemove(item.id)} className="mt-1 text-[#6B6B6B] hover:text-red-500 transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function UnifiedCart() {
  const navigate = useNavigate();
  const { items, grandTotal, finalTotal, isLoading, removeItem, updateQty, checkout, customerId, refreshCart, coupon, applyCoupon, removeCoupon, couponDiscount } = useCartContext();
  const [checkingOut, setCheckingOut] = useState(false);

  // Refetch whenever customerId becomes available (e.g. after guest creation)
  useEffect(() => {
    if (customerId && refreshCart) refreshCart();
  }, [customerId]);

  const serviceItems = items.filter(i => i.itemType === 'service_combo');
  const partItems = items.filter(i => i.itemType === 'part');

  const handleCheckout = async () => {

  if (!customerId) {
    toast.error("Please complete a booking first so we can identify you.");
    return;
  }

  setCheckingOut(true);

  try {

    // 🔥 Track checkout AFTER validation
    window.trackEvent("begin_checkout", {
      currency: "INR",
      value: finalTotal
    });

    const order = await checkout.mutateAsync({ coupon });

    if (order?.id) {
      navigate(createPageUrl("UnifiedOrderConfirmation") + `?orderId=${order.id}`);
    } else {
      toast.error("Checkout failed");
    }

  } catch (e) {
    toast.error(e?.message || "Checkout error");
  } finally {
    setCheckingOut(false);
  }
};

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      {/* Header */}
      <div className="bg-[#003A70] text-white pt-10 pb-5">
        <PageContainer>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-1.5 rounded-full hover:bg-white/10">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold flex-1">My Cart</h1>
          {items.length > 0 && (
            <span className="text-sm text-white/70">{items.length} item{items.length !== 1 ? 's' : ''}</span>
          )}
        </div>
        </PageContainer>
      </div>

      <PageContainer className="py-6 sm:py-10 lg:py-14">
        {items.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm max-w-md mx-auto">
            <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-[#1A1A1A] font-semibold mb-1">Your cart is empty</p>
            <p className="text-sm text-[#6B6B6B] mb-6">Add service combos or parts to get started.</p>
            <Link to={createPageUrl('Home')}>
              <Button className="bg-[#003A70] text-white hover:bg-[#002a55]">Shop Now</Button>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 lg:items-start">
            {/* Left: Cart Items */}
            <div className="flex-1 min-w-0 space-y-4">
              {/* Services */}
              {serviceItems.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                    <span className="text-xs font-bold text-[#003A70] uppercase tracking-wider">Service Combos</span>
                    <span className="text-xs bg-[#003A70]/10 text-[#003A70] px-2 py-0.5 rounded-full">{serviceItems.length}</span>
                  </div>
                  <div className="px-4">
                    {serviceItems.map(item => (
                      <ServiceItem key={item.id} item={item} onRemove={(id) => removeItem.mutate(id)} />
                    ))}
                  </div>
                </div>
              )}

              {/* Parts */}
              {partItems.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                    <span className="text-xs font-bold text-[#003A70] uppercase tracking-wider">Parts & Accessories</span>
                    <span className="text-xs bg-[#003A70]/10 text-[#003A70] px-2 py-0.5 rounded-full">{partItems.length}</span>
                  </div>
                  <div className="px-4">
                    {partItems.map(item => (
                      <PartItem
                        key={item.id}
                        item={item}
                        onRemove={(id) => removeItem.mutate(id)}
                        onQtyChange={(id, qty, unitPrice) => updateQty.mutate({ itemId: id, qty, unitPrice })}
                      />
                    ))}
                  </div>
                </div>
              )}

              <Button onClick={() => navigate(createPageUrl('Home'))} variant="outline"
                className="w-full h-12 border-2 border-[#003A70] text-[#003A70] bg-white hover:bg-[#003A70]/5 font-semibold text-base">
                Continue Shopping
              </Button>
            </div>

            {/* Right: Order Summary (sticky on desktop) */}
            <div className="w-full lg:w-80 xl:w-96 shrink-0 lg:sticky lg:top-20 space-y-4">
              <div className="bg-white rounded-2xl shadow-sm p-5 space-y-3">
                <h2 className="font-bold text-[#1A1A1A] text-base">Order Summary</h2>
                {serviceItems.length > 0 && (
                  <div className="flex justify-between text-sm text-[#6B6B6B]">
                    <span>Services subtotal</span>
                    <span>₹{serviceItems.reduce((s, i) => s + i.lineTotal, 0).toLocaleString('en-IN')}</span>
                  </div>
                )}
                {partItems.length > 0 && (
                  <div className="flex justify-between text-sm text-[#6B6B6B]">
                    <span>Parts subtotal</span>
                    <span>₹{partItems.reduce((s, i) => s + i.lineTotal, 0).toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base border-t border-gray-100 pt-3">
                  <span>Total</span>
                  <span className="text-[#003A70]">₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Coupon Section */}
              <div className="bg-white rounded-2xl shadow-sm p-5">
                <CouponSection
                  grandTotal={grandTotal}
                  coupon={coupon}
                  onCouponApplied={applyCoupon}
                  onCouponRemoved={removeCoupon}
                  customerId={customerId}
                />
              </div>

              {/* Final Total with discount */}
              {couponDiscount > 0 && (
                <div className="bg-white rounded-2xl shadow-sm p-5 space-y-2">
                  <div className="flex justify-between text-sm text-[#6B6B6B]">
                    <span>Subtotal</span>
                    <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm text-green-600 font-medium">
                    <span>Coupon Discount ({coupon.code})</span>
                    <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base border-t border-gray-100 pt-2">
                    <span>Final Total</span>
                    <span className="text-[#003A70]">₹{finalTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              )}

              <Button
                onClick={handleCheckout}
                disabled={checkingOut || items.length === 0}
                className="w-full h-12 bg-[#FFD100] text-[#003A70] hover:bg-[#e6bc00] font-bold text-base"
              >
                {checkingOut ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing…</> : `Proceed to Checkout · ₹${finalTotal.toLocaleString('en-IN')}`}
              </Button>

              <p className="text-xs text-center text-[#6B6B6B]">
                * Payment will be collected after checkout confirmation.
              </p>
            </div>
          </div>
        )}
      </PageContainer>
    </div>
  );
}