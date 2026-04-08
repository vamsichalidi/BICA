import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { detectDomain, shouldRedirect } from '@/lib/domainRouting';

/**
 * DomainRouter - enforces domain-based routing rules
 * Website domain: loads website normally, no redirects
 * App domain: ensures all routes start with /app
 */
export default function DomainRouter({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const domain = detectDomain();

  useEffect(() => {
    const target = shouldRedirect(location.pathname, domain);
    if (target && target !== location.pathname) {
      navigate(target, { replace: true });
    }
  }, [location.pathname, domain, navigate]);

  return <>{children}</>;
}