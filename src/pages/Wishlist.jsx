import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Heart, Trash2, ShoppingCart, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TopHeader from '@/components/navigation/TopHeader';

export default function Wishlist() {
  const queryClient = useQueryClient();

  const { data: wishlistItems = [], isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => base44.entities.WishlistItem.list(),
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
      const existingItems = await base44.entities.CartItem.filter({ product_id: item.product_id });
      if (existingItems.length > 0) {
        return base44.entities.CartItem.update(existingItems[0].id, {
          quantity: existingItems[0].quantity + 1
        });
      }
      return base44.entities.CartItem.create({
        product_id: item.product_id,
        product_name: item.product_name,
        product_image: item.product_image,
        price: item.price,
        quantity: 1
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Wishlist" showBack={true} showWishlist={false} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Wishlist" showBack={true} showWishlist={false} />
        <div className="flex flex-col items-center justify-center px-4 py-20">
          <div className="w-20 h-20 rounded-full bg-[#F4F4F4] flex items-center justify-center mb-4">
            <Heart className="w-10 h-10 text-[#6B6B6B]" />
          </div>
          <h2 className="text-lg font-semibold text-[#1A1A1A] mb-2">Your wishlist is empty</h2>
          <p className="text-sm text-[#6B6B6B] text-center mb-6">
            Save items you love to buy later
          </p>
          <Link to={createPageUrl('Categories')}>
            <Button className="bg-[#003A70] hover:bg-[#002855] text-white">
              Browse Products
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title={`Wishlist (${wishlistItems.length})`} showBack={true} showWishlist={false} />

      <div className="px-4 lg:px-6 py-5 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {wishlistItems.map((item) => (
            <div key={item.id} className="bg-white rounded-xl p-4">
            <div className="flex gap-3">
              <Link
                to={createPageUrl('ProductDetails') + `?id=${item.product_id}`}
                className="w-24 h-24 bg-[#F4F4F4] rounded-lg overflow-hidden shrink-0"
              >
                {item.product_image ? (
                  <img 
                    src={item.product_image} 
                    alt={item.product_name}
                    className="w-full h-full object-contain p-2"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Heart className="w-8 h-8 text-[#6B6B6B]" />
                  </div>
                )}
              </Link>
              
              <div className="flex-1 min-w-0">
                <Link to={createPageUrl('ProductDetails') + `?id=${item.product_id}`}>
                  <h3 className="text-sm font-semibold text-[#1A1A1A] line-clamp-2 hover:text-[#003A70]">
                    {item.product_name}
                  </h3>
                </Link>
                <p className="text-lg font-bold text-[#003A70] mt-2">
                  ₹{item.price?.toFixed(0)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
              <Button
                onClick={() => addToCartMutation.mutate(item)}
                className="flex-1 h-10 bg-[#FFD100] hover:bg-[#E6BC00] text-[#003A70] font-semibold"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Add to Cart
              </Button>
              <Button
                variant="outline"
                onClick={() => removeFromWishlistMutation.mutate(item.id)}
                className="h-10 border-red-300 text-red-500 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}