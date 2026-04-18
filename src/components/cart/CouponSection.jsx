import React, { useState } from 'react';
import { Tag, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

export default function CouponSection({ grandTotal, coupon, onCouponApplied, onCouponRemoved, customerId }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleApply = async () => {
    const applyCode = code.trim().toUpperCase();
    if (!applyCode) return;
    setLoading(true);
    setError('');
    try {
      const res = await base44.functions.invoke('applyCoupon', {
        code: applyCode,
        totalAmount: grandTotal,
        customerId: customerId || undefined,
      });
      const data = res?.data || res;
      if (data?.valid) {
        onCouponApplied({
          code: data.code,
          discount: data.discount,
          type: data.type,
          couponId: data.couponId,
          valid: true,
        });
        setCode('');
      } else {
        setError(data?.reason || 'Invalid coupon code');
      }
    } catch (e) {
      setError(e?.message || 'Failed to apply coupon');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setError('');
    setCode('');
    onCouponRemoved();
  };

  // Applied state
  if (coupon?.valid) {
    return (
      <div className="border border-green-200 bg-green-50 rounded-xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-green-800">Coupon Applied: {coupon.code}</p>
              <p className="text-sm text-green-700">Discount: -₹{coupon.discount.toLocaleString('en-IN')}</p>
            </div>
          </div>
          <button
            onClick={handleRemove}
            className="text-xs font-semibold text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 rounded-lg px-3 py-1.5 transition-colors shrink-0"
          >
            Remove Coupon
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-[#6B6B6B] uppercase tracking-wide">Have a coupon?</p>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B6B6B]" />
          <input
            type="text"
            value={code}
            onChange={e => { setCode(e.target.value.toUpperCase()); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && handleApply()}
            placeholder="Enter coupon code"
            className="w-full h-10 pl-9 pr-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70] uppercase tracking-wider"
          />
        </div>
        <Button
          onClick={handleApply}
          disabled={loading || !code.trim()}
          className="h-10 px-4 bg-[#003A70] hover:bg-[#002855] text-white text-sm font-semibold shrink-0"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
        </Button>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}