import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { User, Package, Car, Heart, MapPin, HelpCircle, FileText, Shield, ChevronRight, LogOut, Loader2, Trash2 } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

export default function AppAccount() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const authenticated = await base44.auth.isAuthenticated();
      setIsAuthenticated(authenticated);
      if (authenticated) {
        const userData = await base44.auth.me();
        setUser(userData);
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const handleLogout = () => {
    base44.auth.logout('/app/home');
  };

  const handleLogin = () => {
    base44.auth.redirectToLogin('/app/account');
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await base44.functions.invoke('deleteAccount', {});
      setShowDeleteDialog(false);
      setDeleteSuccess(true);
      setTimeout(() => base44.auth.logout('/app/home'), 2500);
    } catch {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-screen bg-[#F4F4F4] flex flex-col">
        <AppHeader title="My Account" />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  const menuItems = [
    { icon: Package, label: 'My Orders', path: '/app/orders', description: 'Track orders' },
    { icon: Car, label: 'Saved Vehicles', path: '/app/my-garage', description: 'Manage vehicles' },
    { icon: Heart, label: 'Wishlist', path: '/Wishlist', description: 'Saved items' },
    { icon: MapPin, label: 'Addresses', path: '/Addresses', description: 'Delivery addresses' },
  ];

  const supportItems = [
    { icon: HelpCircle, label: 'Help & Support', path: '/app/help' },
    { icon: FileText, label: 'Terms & Conditions', path: '/app/terms' },
    { icon: Shield, label: 'Privacy Policy', path: '/app/privacy' },
  ];

  return (
    <div className="w-full h-screen bg-[#F4F4F4] flex flex-col">
      <AppHeader title="My Account" />
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 pb-8">
        
        {/* User Profile Card */}
        <div className="bg-white rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-[#003A70] flex items-center justify-center shrink-0">
              <User className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              {isAuthenticated ? (
                <>
                  <h2 className="text-sm font-bold text-[#1A1A1A] truncate">{user?.full_name || 'Welcome!'}</h2>
                  <p className="text-xs text-[#6B6B6B] truncate">{user?.email}</p>
                </>
              ) : (
                <>
                  <h2 className="text-sm font-bold text-[#1A1A1A]">Welcome to BICA</h2>
                  <p className="text-xs text-[#6B6B6B]">Sign in to your account</p>
                </>
              )}
            </div>
          </div>
          
          {!isAuthenticated && (
            <div className="mt-3 flex gap-2">
              <Button onClick={handleLogin} className="flex-1 h-10 bg-[#003A70] hover:bg-[#002855] text-white text-sm font-semibold">
                Sign In
              </Button>
              <Button onClick={handleLogin} variant="outline" className="flex-1 h-10 border-[#003A70] text-[#003A70] text-sm font-semibold">
                Register
              </Button>
            </div>
          )}
        </div>

        {/* Account Menu */}
        <div className="bg-white rounded-2xl overflow-hidden divide-y divide-gray-100">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className="w-full flex items-center justify-between p-3.5 hover:bg-[#F4F4F4] transition-colors active:bg-[#F4F4F4]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#F4F4F4] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-[#003A70]" />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="font-medium text-[#1A1A1A] text-sm">{item.label}</p>
                    <p className="text-xs text-[#6B6B6B]">{item.description}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#6B6B6B] shrink-0 ml-2" />
              </button>
            );
          })}
        </div>

        {/* Support Menu */}
        <div className="bg-white rounded-2xl overflow-hidden">
          <p className="px-3.5 py-2.5 text-xs font-semibold text-[#6B6B6B] uppercase tracking-wide border-b border-gray-100">Support & Legal</p>
          <div className="divide-y divide-gray-100">
            {supportItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className="w-full flex items-center justify-between p-3.5 hover:bg-[#F4F4F4] transition-colors active:bg-[#F4F4F4]"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-[#6B6B6B]" />
                    <span className="text-[#1A1A1A] text-sm">{item.label}</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#6B6B6B]" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Logout Button */}
        {isAuthenticated && (
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 p-3.5 bg-white rounded-2xl text-red-500 font-medium hover:bg-red-50 transition-colors active:bg-red-50"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        )}

        {/* Delete Account */}
        {isAuthenticated && (
          <button
            onClick={() => setShowDeleteDialog(true)}
            className="w-full flex items-center justify-center gap-2 p-3.5 bg-white rounded-2xl text-red-400 font-medium hover:bg-red-50 transition-colors active:bg-red-50 text-sm"
          >
            <Trash2 className="w-4 h-4" />
            Delete Account
          </button>
        )}
      </div>

      {/* Delete success overlay */}
      {deleteSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
          <div className="text-center px-6">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-[#1A1A1A] mb-2">Account Deleted</h2>
            <p className="text-[#6B6B6B] text-xs">Your account has been deleted successfully.</p>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Account?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete your account? This action is permanent and all your data will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAccount}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Yes, Delete My Account'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}