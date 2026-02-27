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
  { label: 'Refund & Cancellation Policy', page: 'Terms' },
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
      <div className="bg-[#003A70] py-4 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap justify-center gap-4 sm:gap-8 lg:gap-12">
          {TRUST_ITEMS.map((item) => (
            <div key={item} className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-[#FFD100] shrink-0" />
              <span className="text-white text-sm font-medium">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer */}
      <footer className="bg-[#0D0D0D] text-white">
        <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* Column 1 — About */}
          <div className="space-y-4">
            <div>
              <h3 className="text-2xl font-extrabold text-[#FFD100] tracking-tight">BICA.</h3>
              <p className="text-gray-300 text-sm mt-2 leading-relaxed">
                Car & Bike Service + Genuine Parts.<br />
                Doorstep service, garage service, and selected auto parts online.
              </p>
            </div>
            <div className="flex items-start gap-2 text-sm text-gray-400">
              <MapPin className="w-4 h-4 text-[#FFD100] shrink-0 mt-0.5" />
              <div>
                <span className="text-white font-medium">Serving:</span>{' '}
                {servingCity}, Andhra Pradesh
                <br />
                <span className="text-gray-500 text-xs">More cities coming soon.</span>
              </div>
            </div>
            <div className="space-y-2">
              <a
                href="tel:+917306777879"
                className="flex items-center gap-2 text-sm text-gray-300 hover:text-[#FFD100] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#FFD100] shrink-0" />
                +91 7306777879
              </a>
              <a
                href="mailto:support@bica.co.in"
                className="flex items-center gap-2 text-sm text-gray-300 hover:text-[#FFD100] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#FFD100] shrink-0" />
                support@bica.co.in
              </a>
            </div>
          </div>

          {/* Column 2 — Quick Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-[#FFD100] mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={createPageUrl(link.page)}
                    className="text-sm text-gray-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Services */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-[#FFD100] mb-4">Services</h4>
            <ul className="space-y-2.5">
              {SERVICES.map((service) => (
                <li key={service} className="text-sm text-gray-300">{service}</li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Policies */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-widest text-[#FFD100] mb-4">Policies & Legal</h4>
            <ul className="space-y-2.5">
              {POLICIES.map((policy) => (
                <li key={policy.label}>
                  <Link
                    to={createPageUrl(policy.page)}
                    className="text-sm text-gray-300 hover:text-white transition-colors"
                  >
                    {policy.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider + Copyright */}
        <div className="border-t border-white/10">
          <div className="max-w-6xl mx-auto px-4 py-4 text-center">
            <p className="text-xs text-gray-500">
              © 2026 BICA. All Rights Reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}