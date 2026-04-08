import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Heart, Trash2, ShoppingCart, Loader2 } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';
import { useCartContext } from '@/components/cart/CartContext';

export default function AppWishlist() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addItem } = useCartContext();
  const [isAuth, setIsAuth] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      setIsAuth(auth);
      setCheckingAuth(false);
    });
  }, []);

  const { data: wishlistItems = [], isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => base44.entities.WishlistItem.list(),
    enabled: isAuth,
  });

  const removeFromWishlistMutation = useMutation({
    mutationFn: (id) => base44.entities.WishlistItem.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['wishlist'] });
      const previous = queryClient.getQueryData(['wishlist']);
      queryClient.setQueryData(['wishlist'], (old = []) => old.filter(item => item.id !== id));
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(['wishlist'], ctx.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  const addToCartMutation = useMutation({
    mutationFn: async (item) => {
      addItem({
        type: 'product',
        productId: item.product_id,
        title: item.product_name,
        unitPrice: item.price,
        qty: 1,
        imageUrl: item.product_image,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    }
  });

  // ── Loading or checking auth ──
  if (checkingAuth || isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <AppHeader title="Wishlist" />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  // ── Not signed in ──
  if (!isAuth) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <AppHeader title="Wishlist" />
        <div className="flex flex-col items-center justify-center px-4 py-20">
          <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm">
            <Heart className="w-10 h-10 text-[#6B6B6B]" />
          </div>
          <h2 className="text-lg font-extrabold text-[#1A1A1A] mb-2">Sign in to your wishlist</h2>
          <p className="text-sm text-[#6B6B6B] text-center mb-6">
            Save items you love to buy later
          </p>
          <button
            onClick={() => base44.auth.redirectToLogin('/app/wishlist')}
            className="bg-[#003A70] hover:bg-[#002855] text-white font-extrabold py-3 px-6 rounded-2xl"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <AppHeader title="Wishlist" />
        <div className="flex flex-col items-center justify-center px-4 py-20">
          <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm">
            <Heart className="w-10 h-10 text-[#6B6B6B]" />
          </div>
          <h2 className="text-lg font-extrabold text-[#1A1A1A] mb-2">Your wishlist is empty</h2>
          <p className="text-sm text-[#6B6B6B] text-center mb-6">
            Save items you love to buy later
          </p>
          <button
            onClick={() => navigate('/app/categories')}
            className="bg-[#003A70] hover:bg-[#002855] text-white font-extrabold py-3 px-6 rounded-2xl"
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title={`Wishlist (${wishlistItems.length})`} />

      <div className="px-4 py-5 space-y-3">
        {wishlistItems.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex gap-3">
              <button
                onClick={() => navigate(`/app/product/${item.product_id}`)}
                className="w-20 h-20 bg-[#F4F4F4] rounded-xl overflow-hidden shrink-0"
              >
                {item.product_image ? (
                  <img 
                    src={item.product_image} 
                    alt={item.product_name}
                    className="w-full h-full object-contain p-2"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Heart className="w-6 h-6 text-[#6B6B6B]" />
                  </div>
                )}
              </button>
              
              <div className="flex-1 min-w-0">
                <button 
                  onClick={() => navigate(`/app/product/${item.product_id}`)}
                  className="text-sm font-bold text-[#1A1A1A] line-clamp-2 hover:text-[#003A70] text-left"
                >
                  {item.product_name}
                </button>
                <p className="text-lg font-extrabold text-[#003A70] mt-2">
                  ₹{item.price?.toFixed(0)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
              <button
                onClick={() => addToCartMutation.mutate(item)}
                className="flex-1 h-10 bg-[#FFD100] hover:bg-[#E6BC00] text-[#003A70] font-bold rounded-xl flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </button>
              <button
                onClick={() => removeFromWishlistMutation.mutate(item.id)}
                className="h-10 w-10 flex items-center justify-center border border-red-300 text-red-500 hover:bg-red-50 rounded-xl"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}