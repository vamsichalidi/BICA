import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Shield, Edit2, Trash2, Loader2, Check, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';

const ROLES = [
  { 
    id: 'admin', 
    name: 'Admin', 
    description: 'Full access to all features',
    color: 'bg-red-100 text-red-800',
    permissions: ['dashboard', 'products', 'orders', 'customers', 'inventory', 'reports', 'settings', 'roles']
  },
  { 
    id: 'staff', 
    name: 'Staff', 
    description: 'Manage orders and inventory',
    color: 'bg-blue-100 text-blue-800',
    permissions: ['dashboard', 'orders', 'inventory']
  },
  { 
    id: 'support', 
    name: 'Support', 
    description: 'View orders and customer info',
    color: 'bg-green-100 text-green-800',
    permissions: ['dashboard', 'orders', 'customers']
  },
];

const PERMISSIONS = [
  { id: 'dashboard', label: 'View Dashboard' },
  { id: 'products', label: 'Manage Products' },
  { id: 'orders', label: 'Manage Orders' },
  { id: 'customers', label: 'View Customers' },
  { id: 'inventory', label: 'Manage Inventory' },
  { id: 'reports', label: 'View Reports' },
  { id: 'settings', label: 'Manage Settings' },
  { id: 'roles', label: 'Manage User Roles' },
];

export default function AdminRoles() {
  const queryClient = useQueryClient();
  const [showDialog, setShowDialog] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('staff');

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list(),
  });

  const adminUsers = users.filter(u => u.role === 'admin');
  const staffUsers = users.filter(u => u.role === 'user'); // In real app, you'd have a staff role

  const handleInvite = async () => {
    if (!inviteEmail) {
      toast.error('Please enter an email');
      return;
    }
    
    try {
      await base44.users.inviteUser(inviteEmail, inviteRole === 'admin' ? 'admin' : 'user');
      toast.success(`Invitation sent to ${inviteEmail}`);
      setShowDialog(false);
      setInviteEmail('');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    } catch (error) {
      toast.error('Failed to send invitation');
    }
  };

  return (
    <AdminLayout currentPage="AdminRoles">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">User Roles & Permissions</h2>
            <p className="text-sm text-[#6B6B6B]">Manage team access and permissions</p>
          </div>
          <Button onClick={() => setShowDialog(true)} className="bg-[#003A70] hover:bg-[#002855]">
            <Plus className="w-4 h-4 mr-2" />
            Invite User
          </Button>
        </div>

        {/* Role Cards */}
        <div className="grid md:grid-cols-3 gap-4">
          {ROLES.map((role) => (
            <Card key={role.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Shield className="w-5 h-5 text-[#003A70]" />
                    {role.name}
                  </CardTitle>
                  <Badge className={role.color}>{role.id}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-[#6B6B6B] mb-4">{role.description}</p>
                <div className="space-y-2">
                  {PERMISSIONS.map((perm) => (
                    <div key={perm.id} className="flex items-center gap-2 text-sm">
                      {role.permissions.includes(perm.id) ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <div className="w-4 h-4" />
                      )}
                      <span className={role.permissions.includes(perm.id) ? 'text-[#1A1A1A]' : 'text-gray-400'}>
                        {perm.label}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Team Members */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Users className="w-5 h-5" />
              Team Members ({users.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-[#003A70]" />
              </div>
            ) : users.length === 0 ? (
              <p className="text-center text-[#6B6B6B] py-8">No team members yet</p>
            ) : (
              <div className="space-y-3">
                {users.map((user) => {
                  const role = ROLES.find(r => r.id === user.role) || ROLES[1];
                  return (
                    <div key={user.id} className="flex items-center justify-between p-3 bg-[#F4F4F4] rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#003A70] flex items-center justify-center">
                          <span className="text-white font-medium">
                            {user.full_name?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{user.full_name || 'No Name'}</p>
                          <p className="text-sm text-[#6B6B6B]">{user.email}</p>
                        </div>
                      </div>
                      <Badge className={role.color}>{role.name}</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Invite Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite Team Member</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Email Address</Label>
                <Input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@example.com"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Role</Label>
                <Select value={inviteRole} onValueChange={setInviteRole}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES.map(role => (
                      <SelectItem key={role.id} value={role.id}>
                        <div className="flex items-center gap-2">
                          <span>{role.name}</span>
                          <span className="text-xs text-[#6B6B6B]">- {role.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-3 pt-4">
                <Button variant="outline" onClick={() => setShowDialog(false)} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleInvite} className="flex-1 bg-[#003A70] hover:bg-[#002855]">
                  Send Invite
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}