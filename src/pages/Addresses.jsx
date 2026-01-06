import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MapPin, Plus, Trash2, Star, Edit2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import TopHeader from '@/components/navigation/TopHeader';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function Addresses() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [formData, setFormData] = useState({
    full_name: '',
    address_line1: '',
    address_line2: '',
    city: '',
    postcode: '',
    phone: '',
  });

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => base44.entities.Address.list(),
  });

  const createAddressMutation = useMutation({
    mutationFn: (data) => base44.entities.Address.create({
      ...data,
      is_default: addresses.length === 0,
      type: 'shipping'
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      resetForm();
    }
  });

  const updateAddressMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Address.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      resetForm();
    }
  });

  const deleteAddressMutation = useMutation({
    mutationFn: (id) => base44.entities.Address.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    }
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (id) => {
      await Promise.all(
        addresses.map(a => 
          base44.entities.Address.update(a.id, { is_default: a.id === id })
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    }
  });

  const resetForm = () => {
    setShowForm(false);
    setEditingAddress(null);
    setFormData({
      full_name: '',
      address_line1: '',
      address_line2: '',
      city: '',
      postcode: '',
      phone: '',
    });
  };

  const handleEdit = (address) => {
    setEditingAddress(address);
    setFormData({
      full_name: address.full_name || '',
      address_line1: address.address_line1 || '',
      address_line2: address.address_line2 || '',
      city: address.city || '',
      postcode: address.postcode || '',
      phone: address.phone || '',
    });
    setShowForm(true);
  };

  const handleSubmit = () => {
    if (editingAddress) {
      updateAddressMutation.mutate({ id: editingAddress.id, data: formData });
    } else {
      createAddressMutation.mutate(formData);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Addresses" showBack={true} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Addresses" showBack={true} />

      <div className="px-4 py-5 space-y-4">
        {addresses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 rounded-full bg-[#F4F4F4] flex items-center justify-center mb-4">
              <MapPin className="w-10 h-10 text-[#6B6B6B]" />
            </div>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-2">No saved addresses</h2>
            <p className="text-sm text-[#6B6B6B] text-center mb-6">
              Add an address for faster checkout
            </p>
            <Button 
              onClick={() => setShowForm(true)}
              className="bg-[#003A70] hover:bg-[#002855] text-white"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Address
            </Button>
          </div>
        ) : (
          <>
            {addresses.map((address) => (
              <div
                key={address.id}
                className={`bg-white rounded-xl p-4 ${
                  address.is_default ? 'border-2 border-[#003A70]' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-[#1A1A1A]">{address.full_name}</p>
                      {address.is_default && (
                        <span className="px-2 py-0.5 bg-[#003A70] text-white text-xs font-medium rounded">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#6B6B6B] mt-2">
                      {address.address_line1}<br />
                      {address.address_line2 && <>{address.address_line2}<br /></>}
                      {address.city}, {address.postcode}<br />
                      {address.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(address)}
                    className="flex-1 h-10"
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                  {!address.is_default && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDefaultMutation.mutate(address.id)}
                      className="h-10 border-[#003A70] text-[#003A70]"
                    >
                      <Star className="w-4 h-4" />
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteAddressMutation.mutate(address.id)}
                    className="h-10 border-red-300 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}

            <Button 
              variant="outline"
              onClick={() => setShowForm(true)}
              className="w-full h-12 border-dashed border-2 border-[#003A70] text-[#003A70] font-semibold"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add New Address
            </Button>
          </>
        )}
      </div>

      {/* Address Form Dialog */}
      <Dialog open={showForm} onOpenChange={resetForm}>
        <DialogContent className="max-w-md mx-4">
          <DialogHeader>
            <DialogTitle>
              {editingAddress ? 'Edit Address' : 'Add New Address'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            <div>
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="address_line1">Address Line 1</Label>
              <Input
                id="address_line1"
                value={formData.address_line1}
                onChange={(e) => setFormData(prev => ({ ...prev, address_line1: e.target.value }))}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="address_line2">Address Line 2</Label>
              <Input
                id="address_line2"
                value={formData.address_line2}
                onChange={(e) => setFormData(prev => ({ ...prev, address_line2: e.target.value }))}
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="postcode">Postcode</Label>
                <Input
                  id="postcode"
                  value={formData.postcode}
                  onChange={(e) => setFormData(prev => ({ ...prev, postcode: e.target.value }))}
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                className="mt-1"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={!formData.full_name || !formData.address_line1 || !formData.city || !formData.postcode}
              className="w-full h-11 bg-[#003A70] hover:bg-[#002855] text-white font-semibold"
            >
              {editingAddress ? 'Save Changes' : 'Add Address'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}