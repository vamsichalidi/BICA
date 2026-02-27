import React, { useState } from 'react';
import { CheckSquare, Square } from 'lucide-react';

const CHECKLIST_GROUPS = [
  {
    group: 'Mobile / Responsive',
    items: [
      'Mobile: No horizontal overflow on Home, Categories, ProductListing pages',
      'Mobile: Buttons and CTAs are full-width and easy to tap',
      'Mobile: WhatsApp floating button stays fixed at bottom-right while scrolling',
      'Mobile: Header does not overlap page content',
      'Mobile: Images are not stretched or distorted',
      'Tablet: Two-column layouts look correct at 768px',
      'Desktop: Max-width containers centered with proper padding',
    ],
  },
  {
    group: 'Product Pages',
    items: [
      'Product listing shows all active products from DB (not hardcoded)',
      'Product card shows correct name, price, brand, and image',
      'Product detail page shows specifications and images from DB',
      'Out-of-stock products are hidden or marked appropriately',
      'Discounted price shows original_price struck through',
    ],
  },
  {
    group: 'Service Plans',
    items: [
      'Service plan cards show names/prices from ServiceComboConfig + PricingRule (not hardcoded)',
      'Inclusions list on each plan is from DB',
      'Bike service combos show correctly when vehicleType=bike',
      'Car service combos show correctly when vehicleType=car',
      'Home service fee shown correctly for applicable plans',
    ],
  },
  {
    group: 'Booking Flow',
    items: [
      'Booking step 1: Vehicle selection works',
      'Booking step 2: Service plan + mode selection works',
      'Booking step 3: Date/time picker works',
      'Booking step 4: Contact details form validates correctly',
      'Booking confirmation shows booking reference',
      'Admin can see new booking in AdminBookings',
      'Admin can change booking status',
    ],
  },
  {
    group: 'Admin -> UI Sync',
    items: [
      'Admin: Update a product price → refresh customer page → new price shows',
      'Admin: Hide a product (is_active=false) → product disappears from listings',
      'Admin: Update service plan name → customer-facing service page shows new name',
      'Admin: Update pricing rule → service plan card shows new price',
      'Admin: Add a new product → appears in product listing without page rebuild',
    ],
  },
  {
    group: 'Auth & Permissions',
    items: [
      'Admin pages (AdminDashboard, etc.) redirect guests to login',
      'Admin pages redirect non-admin logged-in users to Home',
      'Logged-in user sees their saved vehicles and orders',
      'Guest can browse products and add to cart',
    ],
  },
  {
    group: 'Navigation & Footer',
    items: [
      'All header nav links lead to correct pages (no 404)',
      'All footer links lead to correct pages',
      'Policy pages (Terms, Privacy, Refund, Shipping) load with content',
      'Back button works correctly on product detail and booking pages',
      'Logo always navigates to Home',
    ],
  },
];

export default function QAManualChecklist() {
  const [checked, setChecked] = useState({});

  const toggle = (key) => setChecked(prev => ({ ...prev, [key]: !prev[key] }));

  const total = CHECKLIST_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
  const done = Object.values(checked).filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* Progress */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
        <span className="text-sm font-medium text-[#1A1A1A]">Manual Checklist Progress</span>
        <div className="flex items-center gap-3">
          <div className="w-40 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#003A70] rounded-full transition-all"
              style={{ width: `${total ? (done / total) * 100 : 0}%` }}
            />
          </div>
          <span className="text-sm font-bold text-[#003A70]">{done}/{total}</span>
        </div>
      </div>

      {/* Groups */}
      {CHECKLIST_GROUPS.map(group => (
        <div key={group.group} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-[#003A70]/5 px-4 py-3 border-b border-gray-100">
            <h3 className="font-semibold text-[#003A70] text-sm">{group.group}</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {group.items.map((item, i) => {
              const key = `${group.group}-${i}`;
              const isChecked = !!checked[key];
              return (
                <button
                  key={key}
                  onClick={() => toggle(key)}
                  className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors ${isChecked ? 'bg-green-50' : ''}`}
                >
                  {isChecked
                    ? <CheckSquare className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                    : <Square className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />}
                  <span className={`text-sm ${isChecked ? 'line-through text-[#6B6B6B]' : 'text-[#1A1A1A]'}`}>
                    {item}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}