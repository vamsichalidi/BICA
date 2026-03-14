import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Phone, Mail, MapPin, CheckCircle } from 'lucide-react';

const TRUST_ITEMS = [
  'Genuine Parts',
  'Transparent Pricing',
  'Doorstep Service',
  'Customer Support',
];

const QUICK_LINKS = [
  { label: 'Home', page: 'Home' },
  { label: 'BICA Service Plans', page: 'CarServiceCombos' },
  { label: 'Parts Store', page: 'AllProducts' },
  { label: 'Contact Us', page: 'Support' },
];

const SERVICES = [
  'Car Service',
  'Bike Service',
  'Doorstep Service',
  'Garage Service',
  'Periodic Maintenance',
];

const POLICIES = [
  { label: 'Terms & Conditions', page: 'Terms' },
  { label: 'Privacy Policy', page: 'Privacy' },
  { label: 'Refund & Cancellation Policy', page: 'RefundPolicy' },
  { label: 'Shipping Policy', page: 'ShippingPolicy' },
];

export default function BicaFooter() {
  const [servingCity, setServingCity] = useState('Vijayawada');

  useEffect(() => {
    // Future: detect city via geolocation
    // For now always show Vijayawada
    // navigator.geolocation.getCurrentPosition(async (pos) => { ... })
    setServingCity('Vijayawada');
  }, []);

  return (
    <div className="w-full">
      {/* Trust Bar */}
      <div className="bg-[#EAF2FF] py-4 px-4 border-t border-[#d0e4fb]">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-center gap-4 sm:gap-8 lg:gap-12">
          {TRUST_ITEMS.map((item) => (
            <div key={item} className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#1E5EFF] shrink-0" />
              <span className="text-[#0F2D4D] text-sm font-medium">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer */}
      <footer className="bg-[#F4F6F9] border-t border-[#dde3ed]">
        <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* Column 1 — About */}
          <div className="space-y-4">
            <div>
              <h3 className="text-2xl font-extrabold text-[#0F2D4D] tracking-tight">BICA.</h3>
              <p className="text-[#333333] text-sm mt-2 leading-relaxed">
                Car & Bike Service + Genuine Parts.<br />
                Doorstep service, garage service, and selected auto parts online.
              </p>
            </div>
            <div className="flex items-start gap-2 text-sm text-[#333333]">
              <MapPin className="w-4 h-4 text-[#1E5EFF] shrink-0 mt-0.5" />
              <div>
                <span className="text-[#0F2D4D] font-semibold">Serving:</span>{' '}
                {servingCity}, Andhra Pradesh
                <br />
                <span className="text-[#888] text-xs">More cities coming soon.</span>
              </div>
            </div>
            <div className="space-y-2">
              <a
                href="tel:+919000177879"
                className="flex items-center gap-2 text-sm text-[#333333] hover:text-[#1E5EFF] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#1E5EFF] shrink-0" />
                +91 9000177879
              </a>
              <a
                href="mailto:support@bica.co.in"
                className="flex items-center gap-2 text-sm text-[#333333] hover:text-[#1E5EFF] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#1E5EFF] shrink-0" />
                support@bica.co.in
              </a>
            </div>
          </div>

          {/* Column 2 — Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#0F2D4D] mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={createPageUrl(link.page)}
                    className="text-sm text-[#1E5EFF] hover:text-[#0040cc] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Services */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#0F2D4D] mb-4">Services</h4>
            <ul className="space-y-2.5">
              {SERVICES.map((service) => (
                <li key={service} className="text-sm text-[#333333]">{service}</li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Policies */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#0F2D4D] mb-4">Policies & Legal</h4>
            <ul className="space-y-2.5">
              {POLICIES.map((policy) => (
                <li key={policy.label}>
                  <Link
                    to={createPageUrl(policy.page)}
                    className="text-sm text-[#1E5EFF] hover:text-[#0040cc] transition-colors"
                  >
                    {policy.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider + Copyright */}
        <div className="border-t border-[#dde3ed]">
          <div className="max-w-6xl mx-auto px-4 py-4 text-center">
            <p className="text-xs text-[#888]">
              © 2026 BICA. All Rights Reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}