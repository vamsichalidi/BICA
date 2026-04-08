import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Wrench, CalendarCheck, MapPin, MoreHorizontal } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Home',     icon: Home,          path: '/app/home' },
  { label: 'Services', icon: Wrench,         path: '/app/services' },
  { label: 'Bookings', icon: CalendarCheck,  path: '/app/my-bookings' },
  { label: 'Location', icon: MapPin,          path: '/app/location' },
  { label: 'More',     icon: MoreHorizontal, path: '/app/more' },
];

const ACTIVE = '#0B3D91';
const INACTIVE = '#9CA3AF';

export default function AppBottomNav() {
  const { pathname } = useLocation();

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200 z-50"
         style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="flex items-center justify-around h-16">
        {NAV_ITEMS.map(({ label, icon: Icon, path }) => {
          const active = pathname === path || (pathname === '/app' && path === '/app/home');
          return (
            <Link
              key={path}
              to={path}
              className="flex flex-col items-center justify-center flex-1 h-full gap-0.5 transition-colors"
            >
              <Icon
                size={22}
                strokeWidth={active ? 2.5 : 1.8}
                color={active ? ACTIVE : INACTIVE}
              />
              <span
                className="text-[10px] font-medium"
                style={{ color: active ? ACTIVE : INACTIVE }}
              >
                {label}
              </span>
              {active && (
                <div
                  className="absolute bottom-0 w-10 h-0.5 rounded-t-full"
                  style={{ background: ACTIVE }}
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}