import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronDown, Plus, Package, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function CategoryProductManager() {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [expandedCategory, setExpandedCategory] = useState('');
  const queryClient = useQueryClient();

  const { data: categories = [] } = useQuery({
    queryKey: ['adminCategories'],
    queryFn: () => base44.entities.Category.list(),
  });

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['categoryProducts', selectedCategory],
    queryFn: () => base44.entities.Product.filter({ category_id: selectedCategory, is_active: true }),
    enabled: !!selectedCategory,
  });

  const updateProductCategoryMutation = useMutation({
    mutationFn: (product) => base44.entities.Product.update(product.id, { category_id: selectedCategory }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categoryProducts'] });
    },
  });

  const topLevelCategories = categories.filter(c => !c.parent_id);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Package className="w-5 h-5 text-[#003A70]" />
          Category Products
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {topLevelCategories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedCategory && (
            <div className="space-y-2">
              <p className="text-sm text-[#6B6B6B]">
                {products.length} active products in {categories.find(c => c.id === selectedCategory)?.name}
              </p>
              
              {isLoading ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="w-5 h-5 animate-spin text-[#003A70]" />
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-[#6B6B6B]">No products in this category</p>
                </div>
              ) : (
                <div className="max-h-40 overflow-y-auto space-y-1">
                  {products.slice(0, 5).map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm text-[#1A1A1A]">{product.name}</span>
                      <span className="text-xs text-[#6B6B6B]">₹{product.price}</span>
                    </div>
                  ))}
                  {products.length > 5 && (
                    <p className="text-xs text-[#6B6B6B] text-center py-1">
                      +{products.length - 5} more
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}