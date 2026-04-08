import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { User, Loader2 } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

export default function AppAccount() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });

  useEffect(() => {
    const checkAuth = async () => {
      const authenticated = await base44.auth.isAuthenticated();
      if (!authenticated) {
        navigate('/app/home');
        return;
      }
      const userData = await base44.auth.me();
      setUser(userData);
      setFormData({
        name: userData?.full_name || '',
        email: userData?.email || '',
        phone: userData?.phone || '',
      });
      setLoading(false);
    };
    checkAuth();
  }, [navigate]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({
        full_name: formData.name,
        phone: formData.phone,
      });
      setUser(prev => ({ ...prev, full_name: formData.name, phone: formData.phone }));
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Update failed:', error);
      alert('Failed to update profile');
    } finally {
      setSaving(false);
    }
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
      alert('Failed to delete account');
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

  return (
    <div className="w-full h-screen bg-[#F4F4F4] flex flex-col">
      <AppHeader title="My Account" />
      <div className="flex-1 overflow-y-auto px-4 py-5 pb-8">
        
        {/* Profile Avatar */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-[#003A70] flex items-center justify-center">
            <span className="text-white font-extrabold text-2xl">
              {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
        </div>

        {/* Edit Form */}
        <div className="bg-white rounded-2xl p-5 space-y-4 mb-6">
          <div>
            <label className="text-xs font-semibold text-[#1A1A1A] block mb-2">Full Name</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Your name"
              className="h-11 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#1A1A1A] block mb-2">Email Address</label>
            <Input
              type="email"
              value={formData.email}
              disabled
              placeholder="your@email.com"
              className="h-11 text-sm bg-gray-50 cursor-not-allowed"
            />
            <p className="text-xs text-[#6B6B6B] mt-1">Email cannot be changed</p>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#1A1A1A] block mb-2">Phone Number (Optional)</label>
            <Input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              placeholder="+44 1234 567890"
              className="h-11 text-sm"
            />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full h-11 bg-[#003A70] hover:bg-[#002855] text-white font-semibold rounded-lg mt-5 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
          </button>
        </div>

        {/* Delete Account Section */}
        <button
          onClick={() => setShowDeleteDialog(true)}
          className="w-full bg-white rounded-2xl px-5 py-3.5 text-center font-semibold text-red-500 hover:bg-red-50 transition-colors active:bg-red-50 text-sm"
        >
          Delete Account
        </button>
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