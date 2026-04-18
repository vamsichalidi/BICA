import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { 
  LayoutDashboard, Package, FolderTree, Wrench, MapPin, 
  ShoppingBag, Users, Settings, Menu, X, LogOut, Home, Loader2, ChevronDown, Shield, Tag
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const navItems = [
  { name: 'Dashboard', icon: LayoutDashboard, page: 'AdminDashboard' },
  { 
    name: 'Products', 
    icon: Package, 
    page: 'AdminProducts',
    subItems: [
    { name: 'Add Product', page: 'AdminProductFormWizard' },
    { name: 'Manage Products', page: 'AdminProducts' },
    { name: 'Bulk Upload', page: 'AdminBulkUpload' },
    { name: 'Data Migration', page: 'AdminDataMigration' },
    { name: 'Fix Category Links', page: 'AdminProductCategoryFix' },
    { name: 'Fix Service Parts', page: 'AdminFixServiceParts' }
    ]
  },
  { 
    name: 'Categories', 
    icon: FolderTree, 
    page: 'AdminCategories',
    subItems: [
      { name: 'Manage Categories', page: 'AdminCategories' },
      { name: 'Category Setup', page: 'AdminCategorySetup' }
    ]
  },
  { name: 'Orders', icon: ShoppingBag, page: 'AdminOrders' },
  {
    name: 'Service',
    icon: Wrench,
    page: 'AdminServiceCombos',
    subItems: [
      { name: 'Service Combos',  page: 'AdminServiceCombos' },
      { name: 'Pricing Rules',   page: 'AdminPricingRules' },
      { name: 'Add-Ons',         page: 'AdminAddOns' },
      { name: 'Garages',         page: 'AdminGarages' },
      { name: 'Bookings',        page: 'AdminBookings' },
      { name: 'Service Orders',    page: 'AdminServiceOrders' },
      { name: 'Oil Options',       page: 'AdminOilConfig' },
      { name: 'Service Areas',     page: 'AdminServiceAreas' },
      { name: 'Booking Schedule',  page: 'AdminBookingSchedule' },
      { name: 'Settings',          page: 'AdminServiceSettings' },
    ]
  },
  { name: 'Coupons', icon: Tag, page: 'AdminCoupons' },
  { name: 'Users', icon: Users, page: 'AdminUsers' },
  { name: 'Settings', icon: Settings, page: 'AdminSettings' },
  { 
    name: 'QA / Testing', 
    icon: Shield, 
    page: 'AdminQADashboard',
    subItems: [
      { name: 'QA Dashboard', page: 'AdminQADashboard' },
      { name: 'Product Readiness', page: 'AdminProductReadiness' },
    ]
  },
];

export default function AdminLayout({ children, currentPage }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedItem, setExpandedItem] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await base44.auth.me();
        if (currentUser.role !== 'admin') {
          navigate(createPageUrl('Home'));
          return;
        }
        setUser(currentUser);
      } catch (error) {
        base44.auth.redirectToLogin(window.location.pathname);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, [navigate]);

  const handleLogout = () => {
    base44.auth.logout(createPageUrl('Home'));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', minHeight: '100vh', display: 'flex', overflow: 'hidden' }} className="bg-[#F4F4F4]">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-[#003A70] text-white p-4 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-baseline">
            <span className="text-xl font-bold">BICA</span>
            <span className="text-xl font-bold text-[#FFD100]">.</span>
          </div>
          <span className="text-xs bg-[#FFD100] text-[#003A70] px-2 py-0.5 rounded font-semibold">ADMIN</span>
        </div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Overlay (Mobile) */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — fixed on mobile, sticky column on desktop */}
      <aside className={`
        fixed top-0 left-0 h-screen w-64 bg-white border-r border-gray-200 z-50
        flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:shrink-0 lg:transform-none lg:z-auto
      `}>
        {/* Logo */}
        <div className="p-6 border-b border-gray-200 shrink-0">
          <div className="inline-flex items-baseline">
            <span className="text-2xl font-bold text-[#003A70]">BICA</span>
            <span className="text-[#FFD100] text-2xl font-bold">.</span>
          </div>
          <p className="text-xs text-[#6B6B6B] mt-1 font-semibold">Admin Dashboard</p>
        </div>

        {/* Navigation — scrollable */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          <Link 
            to={createPageUrl('Home')}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-[#6B6B6B] hover:bg-[#F4F4F4] transition-colors"
            onClick={() => setSidebarOpen(false)}
          >
            <Home className="w-5 h-5" />
            <span className="text-sm font-medium">Customer Site</span>
          </Link>

          <div className="h-px bg-gray-200 my-2" />

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.page || item.subItems?.some(sub => sub.page === currentPage);
            const isExpanded = expandedItem === item.name;
            const showNewBadge = item.name === 'Service' && (currentPage === 'AdminBookings' || currentPage === 'AdminServiceOrders');

            if (item.subItems) {
              return (
                <div key={item.name}>
                  <button
                    onClick={() => setExpandedItem(isExpanded ? null : item.name)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors relative ${
                      isActive 
                        ? 'bg-[#003A70] text-white' 
                        : 'text-[#6B6B6B] hover:bg-[#F4F4F4]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium flex-1 text-left">{item.name}</span>
                    {showNewBadge && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                        NEW
                      </span>
                    )}
                    <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>
                  {isExpanded && (
                    <div className="ml-6 mt-1 space-y-1">
                      {item.subItems.map((subItem) => (
                        <Link
                          key={subItem.page}
                          to={createPageUrl(subItem.page)}
                          className={`block px-4 py-2 rounded-lg text-sm transition-colors ${
                            currentPage === subItem.page
                              ? 'bg-[#003A70] text-white'
                              : 'text-[#6B6B6B] hover:bg-[#F4F4F4]'
                          }`}
                          onClick={() => setSidebarOpen(false)}
                        >
                          {subItem.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-[#003A70] text-white' 
                    : 'text-[#6B6B6B] hover:bg-[#F4F4F4]'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User & Logout — sticky footer */}
        <div className="shrink-0 p-4 border-t border-gray-200 bg-white">
          <div className="mb-3 px-2">
            <p className="text-xs text-[#6B6B6B]">Logged in as</p>
            <p className="text-sm font-semibold text-[#1A1A1A] truncate">{user?.email}</p>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="w-full justify-start text-red-600 border-red-200 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-h-screen overflow-y-auto pt-14 lg:pt-0">
        {children}
      </main>
    </div>
  );
}