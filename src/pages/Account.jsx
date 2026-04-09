import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { 
  User, Package, Car, Heart, MapPin,
  HelpCircle, FileText, Shield, ChevronRight, LogOut, Loader2, Trash2
} from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import { Button } from '@/components/ui/button';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function Account() {
  const { isAuthenticated, user } = base44.auth.useAuth(); // ✅ FIXED
  const navigate = useNavigate();

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);

  const handleLogout = () => {
    base44.auth.logout(createPageUrl('Home'));
  };

  const handleLogin = () => {
    base44.auth.redirectToLogin(window.location.href);
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await base44.functions.invoke('deleteAccount', {});
      setShowDeleteDialog(false);
      setDeleteSuccess(true);

      setTimeout(() => {
        base44.auth.logout('/');
      }, 2500);
    } catch {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  // ✅ AUTH LOADING STATE FIX
  if (isAuthenticated === undefined) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="My Account" showBack={false} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  const menuItems = [
    { icon: Package, label: 'My Orders', path: 'Orders', description: 'Track and view orders' },
    { icon: Car, label: 'Saved Vehicles', path: 'SavedVehicles', description: 'Manage your vehicles' },
    { icon: Heart, label: 'Wishlist', path: 'Wishlist', description: 'Your saved items' },
    { icon: MapPin, label: 'Addresses', path: 'Addresses', description: 'Delivery addresses' },
  ];

  const supportItems = [
    { icon: HelpCircle, label: 'Help & Support', path: 'Support' },
    { icon: FileText, label: 'Terms & Conditions', path: 'Terms' },
    { icon: Shield, label: 'Privacy Policy', path: 'Privacy' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="My Account" showBack={false} />

      <div className="px-4 lg:px-6 py-5 space-y-4 max-w-4xl mx-auto">

        {/* Profile */}
        <div className="bg-white rounded-xl p-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#003A70] flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>

            <div className="flex-1">
              {isAuthenticated ? (
                <>
                  <h2 className="text-lg font-bold text-[#1A1A1A]">
                    {user?.full_name || 'Welcome!'}
                  </h2>
                  <p className="text-sm text-[#6B6B6B]">{user?.email}</p>
                </>
              ) : (
                <>
                  <h2 className="text-lg font-bold text-[#1A1A1A]">Welcome to BICA</h2>
                  <p className="text-sm text-[#6B6B6B]">Sign in to access your account</p>
                </>
              )}
            </div>
          </div>

          {/* LOGIN BUTTON FIX */}
          <div className="mt-4">
            {!isAuthenticated ? (
              <div className="flex gap-3">
                <Button onClick={handleLogin}>
                  Sign In
                </Button>

                <Button onClick={handleLogin} variant="outline">
                  Register
                </Button>
              </div>
            ) : (
              <div style={{ color: "#003A70", fontWeight: "bold" }}>
                Welcome {user?.email || "User"}
              </div>
            )}
          </div>
        </div>

        {/* MENU */}
        <div className="bg-white rounded-xl overflow-hidden">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={createPageUrl(item.path)}
                className={`flex items-center justify-between p-4 hover:bg-[#F4F4F4] ${
                  index !== menuItems.length - 1 ? 'border-b border-gray-100' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#F4F4F4] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#003A70]" />
                  </div>
                  <div>
                    <p className="font-medium text-[#1A1A1A]">{item.label}</p>
                    <p className="text-xs text-[#6B6B6B]">{item.description}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#6B6B6B]" />
              </Link>
            );
          })}
        </div>

        {/* SUPPORT */}
        <div className="bg-white rounded-xl overflow-hidden">
          <p className="px-4 py-3 text-xs font-semibold text-[#6B6B6B] uppercase border-b">
            Support & Legal
          </p>
          {supportItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={createPageUrl(item.path)}
                className="flex items-center justify-between p-4 hover:bg-[#F4F4F4]"
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-[#6B6B6B]" />
                  <span>{item.label}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-[#6B6B6B]" />
              </Link>
            );
          })}
        </div>

        {/* LOGOUT */}
        {isAuthenticated && (
          <button onClick={handleLogout} className="w-full p-4 bg-white rounded-xl text-red-500">
            Sign Out
          </button>
        )}

      </div>
    </div>
  );
}