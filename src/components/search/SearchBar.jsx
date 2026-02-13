import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Search, X, ShoppingCart } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function SearchBar({ 
  placeholder = "Search parts, brands...",
  className = "",
  autoFocus = false,
  onSearch,
  showViewBasket = false
}) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      if (onSearch) {
        onSearch(query);
      } else {
        navigate(createPageUrl('ProductListing') + `?search=${encodeURIComponent(query)}`);
      }
    }
  };

  return (
    <div className={`flex items-center justify-between gap-4 ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex-1 max-w-2xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B6B6B]" />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            autoFocus={autoFocus}
            className="w-full h-12 pl-11 pr-10 rounded-xl bg-white border-0 text-[#1A1A1A] placeholder:text-[#6B6B6B] text-base shadow-sm focus-visible:ring-2 focus-visible:ring-[#FFD100]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6B6B] hover:text-[#1A1A1A]"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </form>
      
      {showViewBasket && (
        <Link to={createPageUrl('Cart')} className="hidden lg:block">
          <Button className="h-12 px-6 bg-[#FFD100] hover:bg-[#FFD100]/90 text-[#003A70] font-bold rounded-xl shadow-sm whitespace-nowrap">
            <ShoppingCart className="w-5 h-5 mr-2" />
            View Basket
          </Button>
        </Link>
      )}
    </div>
  );
}