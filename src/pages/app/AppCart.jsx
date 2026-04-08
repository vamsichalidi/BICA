import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ShoppingCart, Plus, Minus } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';
import { useCartContext } from '@/components/cart/CartContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function AppCart() {
  const navigate = useNavigate();
  const { customerId } = useCartContext();
  const queryClient = useQueryClient();

  const { data: carts = [] } = useQuery({
    queryKey: ['cart', customerId],
    queryFn: () => customerId
      ? base44.entities.Cart.filter({ customerId, status: 'active' })
      : Promise.resolve([]),
    enabled: !!customerId,
  });

  const activeCart = carts[0];

  const { data: cartItems = [] } = useQuery({
    queryKey: ['cartItems', activeCart?.id],
    queryFn: () => base44.entities.CartItem.filter({ cartId: activeCart.id }),
    enabled: !!activeCart?.id,
  });

  const total = cartItems.reduce((sum, item) => sum + (item.lineTotal || 0), 0);

  const updateQty = async (item, delta) => {
    const newQty = (item.qty || 1) + delta;
    if (newQty <= 0) {
      await base44.entities.CartItem.delete(item.id);
    } else {
      await base44.entities.CartItem.update(item.id, {
        qty: newQty,
        lineTotal: item.unitPrice * newQty,
      });
    }
    queryClient.invalidateQueries({ queryKey: ['cartItems', activeCart?.id] });
  };

  const removeItem = async (item) => {
    await base44.entities.CartItem.delete(item.id);
    queryClient.invalidateQueries({ queryKey: ['cartItems', activeCart?.id] });
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title="My Cart" showBack />

      {cartItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 px-8 text-center">
          <div className="w-20 h-20 bg-[#003A70]/8 rounded-2xl flex items-center justify-center mb-5">
            <ShoppingCart size={36} color="#003A70" strokeWidth={1.5} />
          </div>
          <p className="font-extrabold text-[#1A1A1A] text-lg mb-2">Your cart is empty</p>
          <p className="text-[#6B6B6B] text-sm mb-6">Add products or book a service to get started.</p>
          <button
            onClick={() => navigate('/app/home')}
            className="bg-[#003A70] text-white font-extrabold text-sm px-8 py-3 rounded-2xl active:scale-95 transition-transform"
          >
            Browse Services
          </button>
        </div>
      ) : (
        <div className="px-4 pt-5 pb-32">
          <div className="space-y-3">
            {cartItems.map(item => (
              <div key={item.id} className="bg-white rounded-2xl p-4 shadow-sm flex gap-3">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-gray-100"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-[#1A1A1A] leading-tight mb-0.5 truncate">{item.title}</p>
                  {item.brand && <p className="text-[10px] text-[#6B6B6B] mb-2">{item.brand}</p>}
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-[#003A70] text-sm">₹{(item.lineTotal || 0).toLocaleString('en-IN')}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQty(item, -1)}
                        className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200"
                      >
                        <Minus size={12} color="#1A1A1A" />
                      </button>
                      <span className="text-sm font-bold text-[#1A1A1A] w-4 text-center">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item, 1)}
                        className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200"
                      >
                        <Plus size={12} color="#1A1A1A" />
                      </button>
                      <button
                        onClick={() => removeItem(item)}
                        className="w-7 h-7 rounded-full bg-red-50 flex items-center justify-center active:bg-red-100 ml-1"
                      >
                        <Trash2 size={12} color="#ef4444" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="mt-4 bg-white rounded-2xl p-4 shadow-sm">
            <p className="font-extrabold text-[#1A1A1A] text-sm mb-3">Order Summary</p>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-[#6B6B6B]">Subtotal ({cartItems.length} items)</span>
              <span className="font-semibold text-[#1A1A1A]">₹{total.toLocaleString('en-IN')}</span>
            </div>
            <div className="border-t border-gray-100 mt-2 pt-2 flex justify-between">
              <span className="font-extrabold text-[#1A1A1A]">Total</span>
              <span className="font-extrabold text-[#003A70] text-base">₹{total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      )}

      {cartItems.length > 0 && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 px-4 py-4" style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}>
          <button
            onClick={() => navigate('/app/booking')}
            className="w-full bg-[#FFD100] text-[#003A70] font-extrabold text-base rounded-2xl py-4 active:scale-[0.97] transition-transform"
          >
            Proceed to Book · ₹{total.toLocaleString('en-IN')}
          </button>
        </div>
      )}
    </div>
  );
}