import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { detectDomain, shouldRedirect } from '@/lib/domainRouting';

/**
 * DomainRouter - enforces domain-based routing rules
 * Root "/" loads immediately without redirect - primary entry point
 * Website domain: loads website normally
 * App domain: ensures non-root routes start with /app
 */
export default function DomainRouter({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const domain = detectDomain();

  useEffect(() => {
    const target = shouldRedirect(location.pathname, domain);
    if (target) {
      navigate(target, { replace: true });
    }
  }, [location.pathname, domain, navigate]);

  return <>{children}</>;
}