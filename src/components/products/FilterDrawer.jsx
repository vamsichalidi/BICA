import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';

const BRANDS = ['Bosch', 'Brembo', 'Continental', 'Denso', 'Febi', 'Gates', 'LuK', 'Mann', 'NGK', 'SKF', 'TRW', 'Valeo'];

export default function FilterDrawer({ open, onClose, filters, onApplyFilters }) {
  const [localFilters, setLocalFilters] = useState(filters || {
    brands: [],
    priceRange: [0, 5000],
    inStock: false,
    onSale: false,
  });

  const toggleBrand = (brand) => {
    setLocalFilters(prev => ({
      ...prev,
      brands: prev.brands.includes(brand)
        ? prev.brands.filter(b => b !== brand)
        : [...prev.brands, brand]
    }));
  };

  const handleApply = () => {
    onApplyFilters(localFilters);
    onClose();
  };

  const handleReset = () => {
    setLocalFilters({
      brands: [],
      priceRange: [0, 5000],
      inStock: false,
      onSale: false,
    });
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="left" className="w-full sm:w-[400px] p-0 flex flex-col">
        <SheetHeader className="p-4 border-b">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg font-bold text-[#1A1A1A]">Filters</SheetTitle>
            <button onClick={handleReset} className="text-sm text-[#003A70] font-medium">
              Reset All
            </button>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-6">
            {/* Price Range */}
            <div>
              <h3 className="font-semibold text-[#1A1A1A] mb-3">Price Range</h3>
              <div className="px-2">
                <Slider
                  value={localFilters.priceRange}
                  min={0}
                  max={5000}
                  step={10}
                  onValueChange={(value) => setLocalFilters(prev => ({ ...prev, priceRange: value }))}
                  className="mb-2"
                />
                <div className="flex justify-between text-sm text-[#6B6B6B]">
                  <span>₹{localFilters.priceRange[0]}</span>
                  <span>₹{localFilters.priceRange[1]}+</span>
                </div>
              </div>
            </div>

            {/* Brands */}
            <div>
              <h3 className="font-semibold text-[#1A1A1A] mb-3">Brands</h3>
              <div className="grid grid-cols-2 gap-2">
                {BRANDS.map((brand) => (
                  <label
                    key={brand}
                    className={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                      localFilters.brands.includes(brand)
                        ? 'border-[#003A70] bg-[#003A70]/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Checkbox
                      checked={localFilters.brands.includes(brand)}
                      onCheckedChange={() => toggleBrand(brand)}
                      className="data-[state=checked]:bg-[#003A70] data-[state=checked]:border-[#003A70]"
                    />
                    <span className="text-sm text-[#1A1A1A]">{brand}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Additional Filters */}
            <div>
              <h3 className="font-semibold text-[#1A1A1A] mb-3">Availability</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer hover:border-gray-300">
                  <Checkbox
                    checked={localFilters.inStock}
                    onCheckedChange={(checked) => setLocalFilters(prev => ({ ...prev, inStock: checked }))}
                    className="data-[state=checked]:bg-[#003A70] data-[state=checked]:border-[#003A70]"
                  />
                  <span className="text-sm text-[#1A1A1A]">In Stock Only</span>
                </label>
                <label className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer hover:border-gray-300">
                  <Checkbox
                    checked={localFilters.onSale}
                    onCheckedChange={(checked) => setLocalFilters(prev => ({ ...prev, onSale: checked }))}
                    className="data-[state=checked]:bg-[#003A70] data-[state=checked]:border-[#003A70]"
                  />
                  <span className="text-sm text-[#1A1A1A]">On Sale</span>
                </label>
              </div>
            </div>
          </div>
        </ScrollArea>

        <SheetFooter className="p-4 border-t bg-white">
          <Button
            onClick={handleApply}
            className="w-full h-12 bg-[#003A70] hover:bg-[#002855] text-white font-semibold rounded-lg"
          >
            <Check className="w-5 h-5 mr-2" />
            Apply Filters
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}