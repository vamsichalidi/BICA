import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Search, Eye, User, Car, Heart, ShoppingBag, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AdminCustomers() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: () => base44.entities.User.list('-created_date'),
  });

  const { data: allOrders = [] } = useQuery({
    queryKey: ['allOrders'],
    queryFn: () => base44.entities.Order.list(),
  });

  const { data: allVehicles = [] } = useQuery({
    queryKey: ['allVehicles'],
    queryFn: () => base44.entities.SavedVehicle.list(),
  });

  const { data: allWishlists = [] } = useQuery({
    queryKey: ['allWishlists'],
    queryFn: () => base44.entities.WishlistItem.list(),
  });

  const filteredUsers = users.filter(user =>
    user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCustomerStats = (email) => ({
    orders: allOrders.filter(o => o.created_by === email).length,
    vehicles: allVehicles.filter(v => v.created_by === email).length,
    wishlist: allWishlists.filter(w => w.created_by === email).length,
    totalSpent: allOrders.filter(o => o.created_by === email).reduce((sum, o) => sum + (o.total || 0), 0),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1A1A1A]">Customer Management</h1>
        <p className="text-[#6B6B6B]">View and manage registered customers</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-[#003A70]">{users.length}</p>
            <p className="text-sm text-[#6B6B6B]">Total Customers</p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-[#003A70]">{allVehicles.length}</p>
            <p className="text-sm text-[#6B6B6B]">Saved Vehicles</p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-[#003A70]">{allWishlists.length}</p>
            <p className="text-sm text-[#6B6B6B]">Wishlist Items</p>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-4">
            <p className="text-2xl font-bold text-[#003A70]">
              ₹{allOrders.reduce((sum, o) => sum + (o.total || 0), 0).toLocaleString()}
            </p>
            <p className="text-sm text-[#6B6B6B]">Total Revenue</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="bg-white">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B6B6B]" />
            <Input
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Customers Table */}
      <Card className="bg-white">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6B6B6B]">Customer</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6B6B6B]">Joined</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-[#6B6B6B]">Orders</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-[#6B6B6B]">Vehicles</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-[#6B6B6B]">Total Spent</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-[#6B6B6B]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#003A70]" />
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#6B6B6B]">No customers found</td>
                  </tr>
                ) : filteredUsers.map((user) => {
                  const stats = getCustomerStats(user.email);
                  return (
                    <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#003A70] flex items-center justify-center text-white font-semibold">
                            {user.full_name?.charAt(0) || user.email?.charAt(0)?.toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{user.full_name || '-'}</p>
                            <p className="text-xs text-[#6B6B6B]">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-[#6B6B6B]">
                        {new Date(user.created_date).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                          {stats.orders}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                          {stats.vehicles}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-medium">₹{stats.totalSpent.toLocaleString()}</td>
                      <td className="py-3 px-4 text-right">
                        <Button variant="ghost" size="icon" onClick={() => setSelectedCustomer({ ...user, stats })}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Customer Details Dialog */}
      <Dialog open={!!selectedCustomer} onOpenChange={() => setSelectedCustomer(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
          </DialogHeader>
          {selectedCustomer && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#003A70] flex items-center justify-center text-white text-xl font-bold">
                  {selectedCustomer.full_name?.charAt(0) || selectedCustomer.email?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-lg">{selectedCustomer.full_name || 'No Name'}</p>
                  <p className="text-[#6B6B6B]">{selectedCustomer.email}</p>
                  <p className="text-xs text-[#6B6B6B]">
                    Joined {new Date(selectedCustomer.created_date).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <ShoppingBag className="w-5 h-5 mx-auto mb-1 text-[#003A70]" />
                  <p className="text-lg font-bold">{selectedCustomer.stats?.orders}</p>
                  <p className="text-xs text-[#6B6B6B]">Orders</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <Car className="w-5 h-5 mx-auto mb-1 text-[#003A70]" />
                  <p className="text-lg font-bold">{selectedCustomer.stats?.vehicles}</p>
                  <p className="text-xs text-[#6B6B6B]">Vehicles</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <Heart className="w-5 h-5 mx-auto mb-1 text-[#003A70]" />
                  <p className="text-lg font-bold">{selectedCustomer.stats?.wishlist}</p>
                  <p className="text-xs text-[#6B6B6B]">Wishlist</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-[#003A70]">₹{selectedCustomer.stats?.totalSpent?.toLocaleString()}</p>
                  <p className="text-xs text-[#6B6B6B]">Total Spent</p>
                </div>
              </div>

              <Tabs defaultValue="orders">
                <TabsList className="w-full">
                  <TabsTrigger value="orders" className="flex-1">Orders</TabsTrigger>
                  <TabsTrigger value="vehicles" className="flex-1">Vehicles</TabsTrigger>
                </TabsList>
                <TabsContent value="orders" className="mt-4">
                  {allOrders.filter(o => o.created_by === selectedCustomer.email).length === 0 ? (
                    <p className="text-center text-[#6B6B6B] py-4">No orders yet</p>
                  ) : (
                    <div className="space-y-2">
                      {allOrders.filter(o => o.created_by === selectedCustomer.email).slice(0, 5).map(order => (
                        <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-mono text-sm font-medium">{order.order_number}</p>
                            <p className="text-xs text-[#6B6B6B]">{new Date(order.created_date).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">₹{order.total?.toLocaleString()}</p>
                            <p className={`text-xs ${
                              order.status === 'delivered' ? 'text-green-600' : 
                              order.status === 'cancelled' ? 'text-red-600' : 'text-blue-600'
                            }`}>{order.status}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="vehicles" className="mt-4">
                  {allVehicles.filter(v => v.created_by === selectedCustomer.email).length === 0 ? (
                    <p className="text-center text-[#6B6B6B] py-4">No vehicles saved</p>
                  ) : (
                    <div className="space-y-2">
                      {allVehicles.filter(v => v.created_by === selectedCustomer.email).map(vehicle => (
                        <div key={vehicle.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                          <Car className="w-5 h-5 text-[#003A70]" />
                          <div>
                            <p className="font-medium text-sm">{vehicle.make} {vehicle.model}</p>
                            <p className="text-xs text-[#6B6B6B]">{vehicle.year} • {vehicle.registration}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}