import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MapPin, Plus, Trash2, Star, Edit2, Loader2, X } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';

export default function AppAddresses() {
  const queryClient = useQueryClient();
  const [isAuth, setIsAuth] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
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

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      setIsAuth(auth);
      setCheckingAuth(false);
    });
  }, []);

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => base44.entities.Address.list(),
    enabled: isAuth,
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

  // ── Loading or checking auth ──
  if (checkingAuth || isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <AppHeader title="Addresses" />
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
        <AppHeader title="Addresses" />
        <div className="flex flex-col items-center justify-center px-4 py-20">
          <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm">
            <MapPin className="w-10 h-10 text-[#6B6B6B]" />
          </div>
          <h2 className="text-lg font-extrabold text-[#1A1A1A] mb-2">Sign in to save addresses</h2>
          <p className="text-sm text-[#6B6B6B] text-center mb-6">
            Save addresses for faster checkout
          </p>
          <button
            onClick={() => base44.auth.redirectToLogin('/app/addresses')}
            className="bg-[#003A70] hover:bg-[#002855] text-white font-extrabold py-3 px-6 rounded-2xl"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title="Addresses" />

      <div className="px-4 py-5 space-y-3">
        {addresses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm">
              <MapPin className="w-10 h-10 text-[#6B6B6B]" />
            </div>
            <h2 className="text-lg font-extrabold text-[#1A1A1A] mb-2">No saved addresses</h2>
            <p className="text-sm text-[#6B6B6B] text-center mb-6">
              Add an address for faster checkout
            </p>
            <button 
              onClick={() => setShowForm(true)}
              className="bg-[#003A70] hover:bg-[#002855] text-white font-extrabold py-3 px-6 rounded-2xl flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Address
            </button>
          </div>
        ) : (
          <>
            {addresses.map((address) => (
              <div
                key={address.id}
                className={`bg-white rounded-2xl p-4 shadow-sm ${
                  address.is_default ? 'border-2 border-[#003A70]' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-[#1A1A1A]">{address.full_name}</p>
                      {address.is_default && (
                        <span className="px-2 py-0.5 bg-[#003A70] text-white text-xs font-bold rounded-full">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#6B6B6B] mt-2 leading-relaxed">
                      {address.address_line1}<br />
                      {address.address_line2 && <>{address.address_line2}<br /></>}
                      {address.city}, {address.postcode}<br />
                      {address.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => handleEdit(address)}
                    className="flex-1 h-10 border border-gray-200 text-[#003A70] font-bold rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </button>
                  {!address.is_default && (
                    <button
                      onClick={() => setDefaultMutation.mutate(address.id)}
                      className="h-10 w-10 flex items-center justify-center border border-gray-200 text-[#003A70] rounded-xl active:scale-95 transition-transform"
                    >
                      <Star className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteAddressMutation.mutate(address.id)}
                    className="h-10 w-10 flex items-center justify-center border border-red-300 text-red-500 hover:bg-red-50 rounded-xl active:scale-95 transition-transform"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <button 
              onClick={() => setShowForm(true)}
              className="w-full h-12 border-2 border-dashed border-[#003A70] text-[#003A70] font-extrabold rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <Plus className="w-5 h-5" />
              Add New Address
            </button>
          </>
        )}
      </div>

      {/* Address Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#1A1A1A]">
                {editingAddress ? 'Edit Address' : 'Add New Address'}
              </h2>
              <button
                onClick={resetForm}
                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-bold text-[#1A1A1A]">Full Name</label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                  className="w-full h-12 mt-1 px-4 border-2 border-gray-200 rounded-2xl focus:border-[#003A70] outline-none"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-[#1A1A1A]">Address Line 1</label>
                <input
                  type="text"
                  value={formData.address_line1}
                  onChange={(e) => setFormData(prev => ({ ...prev, address_line1: e.target.value }))}
                  className="w-full h-12 mt-1 px-4 border-2 border-gray-200 rounded-2xl focus:border-[#003A70] outline-none"
                  placeholder="123 Main Street"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-[#1A1A1A]">Address Line 2 (Optional)</label>
                <input
                  type="text"
                  value={formData.address_line2}
                  onChange={(e) => setFormData(prev => ({ ...prev, address_line2: e.target.value }))}
                  className="w-full h-12 mt-1 px-4 border-2 border-gray-200 rounded-2xl focus:border-[#003A70] outline-none"
                  placeholder="Apt, Suite, etc"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-bold text-[#1A1A1A]">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                    className="w-full h-12 mt-1 px-4 border-2 border-gray-200 rounded-2xl focus:border-[#003A70] outline-none"
                    placeholder="City"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-[#1A1A1A]">PIN Code</label>
                  <input
                    type="text"
                    value={formData.postcode}
                    onChange={(e) => setFormData(prev => ({ ...prev, postcode: e.target.value }))}
                    className="w-full h-12 mt-1 px-4 border-2 border-gray-200 rounded-2xl focus:border-[#003A70] outline-none"
                    placeholder="PIN"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-[#1A1A1A]">Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full h-12 mt-1 px-4 border-2 border-gray-200 rounded-2xl focus:border-[#003A70] outline-none"
                  placeholder="Phone number"
                />
              </div>

              <button
                onClick={handleSubmit}
                disabled={!formData.full_name || !formData.address_line1 || !formData.city || !formData.postcode}
                className="w-full h-12 bg-[#003A70] hover:bg-[#002855] disabled:opacity-50 text-white font-extrabold rounded-2xl mt-4"
              >
                {editingAddress ? 'Save Changes' : 'Add Address'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}