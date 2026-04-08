import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Wrench, CarFront, MapPin, MoreHorizontal } from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Home',      icon: Home,           path: '/app/home' },
  { label: 'Services',  icon: Wrench,         path: '/app/services' },
  { label: 'My Garage', icon: CarFront,       path: '/app/my-garage' },
  { label: 'Location',  icon: MapPin,         path: '/app/location' },
  { label: 'More',      icon: MoreHorizontal, path: '/app/more' },
];

export default function AppBottomNav() {
  const { pathname } = useLocation();

  return (
    <nav
      className="w-full bg-white border-t border-gray-100"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)',
        boxShadow: '0 -4px 24px rgba(0,58,112,0.10)',
      }}
    >
      <div className="flex items-stretch justify-around h-[64px]">
        {NAV_ITEMS.map(({ label, icon: Icon, path }) => {
          const active =
            pathname === path ||
            (pathname === '/app' && path === '/app/home') ||
            pathname.startsWith(path + '/');

          return (
            <Link
              key={path}
              to={path}
              className="flex flex-col items-center justify-center flex-1 gap-1 relative select-none"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              {/* Active pill highlight */}
              {active && (
                <div
                  className="absolute top-2 rounded-2xl"
                  style={{
                    background: '#003A70',
                    width: 48,
                    height: 32,
                    opacity: 0.08,
                  }}
                />
              )}
              <Icon
                size={22}
                strokeWidth={active ? 2.5 : 1.8}
                color={active ? '#003A70' : '#9CA3AF'}
              />
              <span
                className="text-[10px] font-extrabold leading-none"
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