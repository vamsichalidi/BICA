import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Search, Eye, Loader2, User, ShoppingCart, Heart, Car } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AdminLayout from '@/components/admin/AdminLayout';

export default function AdminCustomers() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list('-created_date'),
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => base44.entities.Order.list('-created_date'),
  });

  const { data: vehicles = [] } = useQuery({
    queryKey: ['admin-vehicles'],
    queryFn: () => base44.entities.SavedVehicle.list(),
  });

  const { data: wishlistItems = [] } = useQuery({
    queryKey: ['admin-wishlists'],
    queryFn: () => base44.entities.WishlistItem.list(),
  });

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCustomerOrders = (email) => orders.filter(o => o.created_by === email);
  const getCustomerVehicles = (email) => vehicles.filter(v => v.created_by === email);
  const getCustomerWishlist = (email) => wishlistItems.filter(w => w.created_by === email);

  return (
    <AdminLayout currentPage="AdminCustomers">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-xl font-bold text-[#1A1A1A]">Customers</h2>
          <p className="text-sm text-[#6B6B6B]">{users.length} registered customers</p>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search customers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Customers Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[#6B6B6B]">No customers found</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.map((user) => {
              const userOrders = getCustomerOrders(user.email);
              const totalSpent = userOrders.reduce((sum, o) => sum + (o.total || 0), 0);
              
              return (
                <Card key={user.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-[#003A70] flex items-center justify-center">
                          <span className="text-white font-semibold">
                            {user.full_name?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-[#1A1A1A]">{user.full_name || 'No Name'}</p>
                          <p className="text-sm text-[#6B6B6B]">{user.email}</p>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => setSelectedCustomer(user)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t">
                      <div className="text-center">
                        <p className="text-lg font-bold text-[#003A70]">{userOrders.length}</p>
                        <p className="text-xs text-[#6B6B6B]">Orders</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-[#003A70]">₹{totalSpent.toLocaleString()}</p>
                        <p className="text-xs text-[#6B6B6B]">Spent</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold text-[#003A70]">{getCustomerVehicles(user.email).length}</p>
                        <p className="text-xs text-[#6B6B6B]">Vehicles</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Customer Details Dialog */}
        <Dialog open={!!selectedCustomer} onOpenChange={() => setSelectedCustomer(null)}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Customer Details</DialogTitle>
            </DialogHeader>
            {selectedCustomer && (
              <div className="space-y-4">
                <div className="flex items-center gap-4 pb-4 border-b">
                  <div className="w-16 h-16 rounded-full bg-[#003A70] flex items-center justify-center">
                    <span className="text-white text-xl font-semibold">
                      {selectedCustomer.full_name?.charAt(0) || selectedCustomer.email?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-lg">{selectedCustomer.full_name || 'No Name'}</p>
                    <p className="text-[#6B6B6B]">{selectedCustomer.email}</p>
                    <p className="text-xs text-[#6B6B6B]">
                      Joined {new Date(selectedCustomer.created_date).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                </div>

                <Tabs defaultValue="orders" className="w-full">
                  <TabsList className="w-full">
                    <TabsTrigger value="orders" className="flex-1">Orders</TabsTrigger>
                    <TabsTrigger value="vehicles" className="flex-1">Vehicles</TabsTrigger>
                    <TabsTrigger value="wishlist" className="flex-1">Wishlist</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="orders" className="space-y-2 mt-4">
                    {getCustomerOrders(selectedCustomer.email).length === 0 ? (
                      <p className="text-center text-[#6B6B6B] py-4">No orders yet</p>
                    ) : (
                      getCustomerOrders(selectedCustomer.email).map((order) => (
                        <div key={order.id} className="flex items-center justify-between p-3 bg-[#F4F4F4] rounded-lg">
                          <div>
                            <p className="font-mono font-semibold text-sm text-[#003A70]">{order.order_number}</p>
                            <p className="text-xs text-[#6B6B6B]">{order.items?.length} items</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">₹{order.total?.toFixed(0)}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                            }`}>{order.status}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </TabsContent>
                  
                  <TabsContent value="vehicles" className="space-y-2 mt-4">
                    {getCustomerVehicles(selectedCustomer.email).length === 0 ? (
                      <p className="text-center text-[#6B6B6B] py-4">No saved vehicles</p>
                    ) : (
                      getCustomerVehicles(selectedCustomer.email).map((vehicle) => (
                        <div key={vehicle.id} className="flex items-center gap-3 p-3 bg-[#F4F4F4] rounded-lg">
                          <Car className="w-5 h-5 text-[#003A70]" />
                          <div>
                            <p className="font-medium">{vehicle.make} {vehicle.model}</p>
                            <p className="text-xs text-[#6B6B6B]">{vehicle.year} • {vehicle.registration}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </TabsContent>
                  
                  <TabsContent value="wishlist" className="space-y-2 mt-4">
                    {getCustomerWishlist(selectedCustomer.email).length === 0 ? (
                      <p className="text-center text-[#6B6B6B] py-4">Empty wishlist</p>
                    ) : (
                      getCustomerWishlist(selectedCustomer.email).map((item) => (
                        <div key={item.id} className="flex items-center gap-3 p-3 bg-[#F4F4F4] rounded-lg">
                          <div className="w-10 h-10 bg-white rounded overflow-hidden">
                            {item.product_image && <img src={item.product_image} alt="" className="w-full h-full object-contain" />}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium truncate">{item.product_name}</p>
                            <p className="text-sm text-[#003A70] font-semibold">₹{item.price}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}