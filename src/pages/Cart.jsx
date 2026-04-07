import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TopHeader from '@/components/navigation/TopHeader';

export default function Cart() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: cartItems = [], isLoading } = useQuery({
    queryKey: ['cartItems'],
    queryFn: () => base44.entities.CartItem.list(),
  });

  const updateQuantityMutation = useMutation({
    mutationFn: ({ id, quantity }) => {
      if (quantity <= 0) return base44.entities.CartItem.delete(id);
      return base44.entities.CartItem.update(id, { quantity });
    },
    onMutate: async ({ id, quantity }) => {
      await queryClient.cancelQueries({ queryKey: ['cartItems'] });
      const previous = queryClient.getQueryData(['cartItems']);
      queryClient.setQueryData(['cartItems'], (old = []) =>
        quantity <= 0
          ? old.filter(item => item.id !== id)
          : old.map(item => item.id === id ? { ...item, quantity } : item)
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(['cartItems'], ctx.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['cartItems'] }),
  });

  const removeItemMutation = useMutation({
    mutationFn: (id) => base44.entities.CartItem.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['cartItems'] });
      const previous = queryClient.getQueryData(['cartItems']);
      queryClient.setQueryData(['cartItems'], (old = []) => old.filter(item => item.id !== id));
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(['cartItems'], ctx.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['cartItems'] }),
  });

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal >= 500 ? 0 : 49;
  const total = subtotal + deliveryFee;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Shopping Cart" showBack={true} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Shopping Cart" showBack={true} />
        <div className="flex flex-col items-center justify-center px-4 py-20">
          <div className="w-20 h-20 rounded-full bg-[#F4F4F4] flex items-center justify-center mb-4">
            <ShoppingBag className="w-10 h-10 text-[#6B6B6B]" />
          </div>
          <h2 className="text-lg font-semibold text-[#1A1A1A] mb-2">Your cart is empty</h2>
          <p className="text-sm text-[#6B6B6B] text-center mb-6">
            Looks like you haven't added any parts yet
          </p>
          <Link to={createPageUrl('Categories')}>
            <Button className="bg-[#003A70] hover:bg-[#002855] text-white">
              Browse Categories
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title={`Cart (${cartItems.length})`} showBack={true} />

      <div className="px-4 lg:px-6 py-5 pb-48 max-w-4xl mx-auto">
        {/* Cart Items */}
        <div className="space-y-3">
          {cartItems.map((item) => (
            <div key={item.id} className="bg-white rounded-xl p-4">
              <div className="flex gap-3">
                <div className="w-20 h-20 bg-[#F4F4F4] rounded-lg overflow-hidden shrink-0">
                  {item.product_image ? (
                    <img 
                      src={item.product_image} 
                      alt={item.product_name}
                      className="w-full h-full object-contain p-2"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBag className="w-8 h-8 text-[#6B6B6B]" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-[#1A1A1A] line-clamp-2">
                    {item.product_name}
                  </h3>
                  <p className="text-base font-bold text-[#003A70] mt-1">
                    ₹{item.price?.toFixed(0)}
                  </p>
                  
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center bg-[#F4F4F4] rounded-lg">
                      <button
                        onClick={() => updateQuantityMutation.mutate({ 
                          id: item.id, 
                          quantity: item.quantity - 1 
                        })}
                        className="p-2 text-[#1A1A1A] hover:bg-gray-200 rounded-l-lg"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-semibold text-[#1A1A1A] text-sm">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantityMutation.mutate({ 
                          id: item.id, 
                          quantity: item.quantity + 1 
                        })}
                        className="p-2 text-[#1A1A1A] hover:bg-gray-200 rounded-r-lg"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <button
                      onClick={() => removeItemMutation.mutate(item.id)}
                      className="p-2 text-[#6B6B6B] hover:text-red-500"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Promo Code */}
        <div className="bg-white rounded-xl p-4 mt-4">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Promo code"
              className="flex-1 h-11 px-4 bg-[#F4F4F4] rounded-lg text-sm"
            />
            <Button variant="outline" className="h-11 px-6 border-[#003A70] text-[#003A70]">
              Apply
            </Button>
          </div>
        </div>

        {/* Free Delivery Banner */}
        {subtotal < 500 && (
          <div className="bg-[#FFD100]/20 rounded-xl p-4 mt-4">
            <p className="text-sm text-[#003A70] font-medium">
              Add ₹{(500 - subtotal).toFixed(0)} more for FREE delivery
            </p>
            <div className="mt-2 h-2 bg-white rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#FFD100] rounded-full"
                style={{ width: `${Math.min(100, (subtotal / 500) * 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Fixed Bottom Summary */}
      <div className="fixed bottom-16 lg:bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 lg:p-6 z-40">
        <div className="max-w-lg lg:max-w-4xl mx-auto">
          {/* Price Summary */}
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-[#6B6B6B]">Subtotal</span>
              <span className="text-[#1A1A1A]">₹{subtotal.toFixed(0)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-[#6B6B6B]">Delivery</span>
              <span className={deliveryFee === 0 ? 'text-green-600 font-medium' : 'text-[#1A1A1A]'}>
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(0)}`}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-200">
              <span className="font-semibold text-[#1A1A1A]">Total</span>
              <span className="font-bold text-lg text-[#003A70]">₹{total.toFixed(0)}</span>
            </div>
          </div>

          {/* Checkout Button */}
          <Button
            onClick={() => navigate(createPageUrl('Checkout'))}
            className="w-full h-12 bg-[#003A70] hover:bg-[#002855] text-white font-bold rounded-lg"
          >
            Proceed to Checkout
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}