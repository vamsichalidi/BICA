import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Wrench, CalendarCheck, MapPin, MoreHorizontal } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Home',     icon: Home,           path: '/app/home' },
  { label: 'Services', icon: Wrench,          path: '/app/services' },
  { label: 'Bookings', icon: CalendarCheck,   path: '/app/my-bookings' },
  { label: 'Location', icon: MapPin,           path: '/app/location' },
  { label: 'More',     icon: MoreHorizontal,  path: '/app/more' },
];

export default function AppBottomNav() {
  const { pathname } = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 z-50 shadow-[0_-2px_12px_rgba(0,58,112,0.08)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center justify-around h-16">
        {NAV_ITEMS.map(({ label, icon: Icon, path }) => {
          const active = pathname === path || (pathname === '/app' && path === '/app/home');
          return (
            <Link
              key={path}
              to={path}
              className="flex flex-col items-center justify-center flex-1 h-full gap-0.5 relative"
            >
              {active && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-b-full bg-[#003A70]" />
              )}
              <Icon
                size={21}
                strokeWidth={active ? 2.5 : 1.8}
                color={active ? '#003A70' : '#9CA3AF'}
              />
              <span
                className="text-[10px] font-semibold"
                style={{ color: active ? '#003A70' : '#9CA3AF' }}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}