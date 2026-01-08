import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, Shield, User, UserCog, Headphones, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';

const roleConfig = {
  admin: { icon: Shield, color: 'bg-red-100 text-red-800', label: 'Admin', description: 'Full access to all features' },
  staff: { icon: UserCog, color: 'bg-blue-100 text-blue-800', label: 'Staff', description: 'Manage orders and products' },
  support: { icon: Headphones, color: 'bg-green-100 text-green-800', label: 'Support', description: 'Customer support access' },
  user: { icon: User, color: 'bg-gray-100 text-gray-800', label: 'Customer', description: 'Regular customer account' },
};

const permissions = [
  { id: 'view_dashboard', label: 'View Dashboard', category: 'Dashboard' },
  { id: 'manage_products', label: 'Manage Products', category: 'Products' },
  { id: 'view_products', label: 'View Products', category: 'Products' },
  { id: 'manage_orders', label: 'Manage Orders', category: 'Orders' },
  { id: 'view_orders', label: 'View Orders', category: 'Orders' },
  { id: 'manage_customers', label: 'Manage Customers', category: 'Customers' },
  { id: 'view_customers', label: 'View Customers', category: 'Customers' },
  { id: 'manage_inventory', label: 'Manage Inventory', category: 'Inventory' },
  { id: 'view_reports', label: 'View Reports', category: 'Reports' },
  { id: 'manage_settings', label: 'Manage Settings', category: 'Settings' },
  { id: 'manage_users', label: 'Manage Users & Roles', category: 'Users' },
];

const defaultRolePermissions = {
  admin: permissions.map(p => p.id),
  staff: ['view_dashboard', 'manage_products', 'view_products', 'manage_orders', 'view_orders', 'view_customers', 'manage_inventory'],
  support: ['view_dashboard', 'view_orders', 'view_customers'],
  user: [],
};

export default function AdminRoles() {
  const queryClient = useQueryClient();
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('staff');
  const [inviting, setInviting] = useState(false);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: () => base44.entities.User.list(),
  });

  const adminUsers = users.filter(u => u.role === 'admin');
  const staffUsers = users.filter(u => u.role === 'staff');
  const supportUsers = users.filter(u => u.role === 'support');

  const handleInvite = async () => {
    if (!inviteEmail) return;
    setInviting(true);
    try {
      await base44.users.inviteUser(inviteEmail, inviteRole);
      toast.success(`Invitation sent to ${inviteEmail}`);
      setShowInvite(false);
      setInviteEmail('');
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
    } catch (error) {
      toast.error('Failed to send invitation');
    }
    setInviting(false);
  };

  const RoleCard = ({ role, users }) => {
    const config = roleConfig[role];
    const Icon = config.icon;
    const perms = defaultRolePermissions[role] || [];

    return (
      <Card className="bg-white">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg ${config.color} flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-lg">{config.label}</CardTitle>
                <CardDescription>{config.description}</CardDescription>
              </div>
            </div>
            <span className="px-3 py-1 bg-gray-100 rounded-full text-sm font-medium">
              {users.length} users
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium text-[#6B6B6B] mb-2">Permissions</p>
              <div className="flex flex-wrap gap-1">
                {perms.length === 0 ? (
                  <span className="text-sm text-[#6B6B6B]">No admin permissions</span>
                ) : perms.slice(0, 5).map(p => (
                  <span key={p} className="px-2 py-0.5 bg-gray-100 rounded text-xs">
                    {permissions.find(pm => pm.id === p)?.label}
                  </span>
                ))}
                {perms.length > 5 && (
                  <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">+{perms.length - 5} more</span>
                )}
              </div>
            </div>

            {users.length > 0 && (
              <div className="pt-3 border-t">
                <p className="text-sm font-medium text-[#6B6B6B] mb-2">Team Members</p>
                <div className="space-y-2">
                  {users.slice(0, 3).map(user => (
                    <div key={user.id} className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#003A70] flex items-center justify-center text-white text-xs font-medium">
                        {user.full_name?.charAt(0) || user.email?.charAt(0)?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{user.full_name || 'No Name'}</p>
                        <p className="text-xs text-[#6B6B6B] truncate">{user.email}</p>
                      </div>
                    </div>
                  ))}
                  {users.length > 3 && (
                    <p className="text-xs text-[#6B6B6B]">+{users.length - 3} more</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">User Roles & Permissions</h1>
          <p className="text-[#6B6B6B]">Manage team members and their access levels</p>
        </div>
        <Button onClick={() => setShowInvite(true)} className="bg-[#003A70] hover:bg-[#002855]">
          <Plus className="w-4 h-4 mr-2" />
          Invite Team Member
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {Object.entries(roleConfig).map(([role, config]) => {
          const Icon = config.icon;
          const count = users.filter(u => u.role === role).length;
          return (
            <Card key={role} className="bg-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg ${config.color} flex items-center justify-center`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{count}</p>
                    <p className="text-sm text-[#6B6B6B]">{config.label}s</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Role Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RoleCard role="admin" users={adminUsers} />
        <RoleCard role="staff" users={staffUsers} />
        <RoleCard role="support" users={supportUsers} />
      </div>

      {/* All Team Members Table */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>All Team Members</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6B6B6B]">User</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6B6B6B]">Role</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-[#6B6B6B]">Joined</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={3} className="py-8 text-center">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#003A70]" />
                    </td>
                  </tr>
                ) : users.filter(u => ['admin', 'staff', 'support'].includes(u.role)).length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-[#6B6B6B]">No team members yet</td>
                  </tr>
                ) : users.filter(u => ['admin', 'staff', 'support'].includes(u.role)).map((user) => {
                  const config = roleConfig[user.role] || roleConfig.user;
                  return (
                    <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#003A70] flex items-center justify-center text-white font-semibold">
                            {user.full_name?.charAt(0) || user.email?.charAt(0)?.toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{user.full_name || 'No Name'}</p>
                            <p className="text-xs text-[#6B6B6B]">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
                          {config.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-[#6B6B6B]">
                        {new Date(user.created_date).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Invite Dialog */}
      <Dialog open={showInvite} onOpenChange={setShowInvite}>
        <DialogContent className="max-w-md">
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
                placeholder="team@example.com"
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
                  <SelectItem value="admin">Admin - Full access</SelectItem>
                  <SelectItem value="staff">Staff - Manage orders & products</SelectItem>
                  <SelectItem value="support">Support - Customer support</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-sm font-medium mb-2">Role Permissions:</p>
              <div className="flex flex-wrap gap-1">
                {(defaultRolePermissions[inviteRole] || []).map(p => (
                  <span key={p} className="px-2 py-0.5 bg-white rounded text-xs border">
                    {permissions.find(pm => pm.id === p)?.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowInvite(false)}>
                Cancel
              </Button>
              <Button 
                className="flex-1 bg-[#003A70]" 
                onClick={handleInvite}
                disabled={!inviteEmail || inviting}
              >
                {inviting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Invitation'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}