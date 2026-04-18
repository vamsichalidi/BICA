import React, { useState, useEffect } from 'react';
import { Tag, X, Loader2, CheckCircle2, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function CouponSection({ grandTotal, coupon, onCouponApplied, onCouponRemoved, customerId }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch active coupons for the dropdown
  const { data: availableCoupons = [] } = useQuery({
    queryKey: ['public-coupons'],
    queryFn: () => base44.entities.Coupon.filter({ is_active: true }, 'code', 50),
    staleTime: 60000,
  });

  // Auto-revalidate when grandTotal changes and a coupon is applied
  useEffect(() => {
    if (!coupon?.valid) return;
    // Re-apply to check if still valid at new total
    base44.functions.invoke('applyCoupon', {
      code: coupon.code,
      totalAmount: grandTotal,
      customerId: customerId || undefined,
    }).then(res => {
      const data = res?.data || res;
      if (!data?.valid) {
        onCouponRemoved();
      }
    }).catch(() => {});
  }, [grandTotal]);

  const handleApply = async (overrideCode) => {
    const applyCode = (overrideCode || code).trim().toUpperCase();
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
            className="text-xs font-semibold text-red-500 hover:text-red-700 border border-red-200 hover:border-red-400 rounded-lg px-3 py-1 transition-colors shrink-0"
          >
            Remove
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-[#6B6B6B] uppercase tracking-wide">Have a coupon?</p>

      {/* Dropdown for available coupons */}
      {availableCoupons.length > 0 && (
        <div className="relative">
          <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B6B6B] pointer-events-none" />
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B6B6B] pointer-events-none" />
          <select
            onChange={e => { if (e.target.value) handleApply(e.target.value); e.target.value = ''; }}
            className="w-full h-10 pl-9 pr-8 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70] appearance-none bg-white cursor-pointer"
            defaultValue=""
          >
            <option value="" disabled>Select a coupon…</option>
            {availableCoupons.map(c => (
              <option key={c.id} value={c.code}>
                {c.code} — {c.type === 'flat' ? `₹${c.value} off` : `${c.value}% off`}
                {c.min_amount ? ` (min ₹${c.min_amount})` : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Manual code entry */}
      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={e => { setCode(e.target.value.toUpperCase()); setError(''); }}
          onKeyDown={e => e.key === 'Enter' && handleApply()}
          placeholder="Or enter code manually"
          className="flex-1 h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70] uppercase tracking-wider"
        />
        <Button
          onClick={() => handleApply()}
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