import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { detectDomain, getRedirectTarget } from '@/lib/domainRouting';

/**
 * DomainRouter - enforces domain-based routing rules
 * Wraps the entire app and intercepts navigation based on domain
 */
export default function DomainRouter({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const domain = detectDomain();

  useEffect(() => {
    const target = getRedirectTarget(location.pathname, domain);
    if (target) {
      navigate(target, { replace: true });
    }
  }, [location.pathname, domain, navigate]);

  return <>{children}</>;
}