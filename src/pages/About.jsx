import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Shield, Truck, Award, Users, ChevronRight } from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';

export default function About() {
  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="About BICA" showBack={true} />

      <div className="px-4 py-5 space-y-5">
        {/* Hero Section */}
        <div className="bg-[#003A70] rounded-xl p-6 text-center">
          <div className="inline-flex items-baseline justify-center">
            <span className="text-3xl font-bold text-white">BICA</span>
            <span className="text-[#FFD100] text-3xl font-bold">.</span>
          </div>
          <p className="text-white/80 mt-3">
            Your trusted partner for quality automotive parts
          </p>
        </div>

        {/* About Text */}
        <div className="bg-white rounded-xl p-4">
          <h2 className="font-semibold text-[#1A1A1A] text-lg mb-3">Our Story</h2>
          <p className="text-sm text-[#6B6B6B] leading-relaxed">
            Founded with a passion for automotive excellence, BICA has grown to become one of India's leading suppliers of quality car parts. We believe that every driver deserves access to reliable, affordable parts that keep their vehicles running smoothly.
          </p>
          <p className="text-sm text-[#6B6B6B] leading-relaxed mt-3">
            Our team of automotive experts works tirelessly to source the best parts from trusted manufacturers worldwide. Whether you're a DIY enthusiast or a professional mechanic, we're here to help you find exactly what you need.
          </p>
        </div>

        {/* Values */}
        <div className="bg-white rounded-xl p-4">
          <h2 className="font-semibold text-[#1A1A1A] text-lg mb-4">Why Choose BICA?</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#003A70]/10 flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5 text-[#003A70]" />
              </div>
              <div>
                <h3 className="font-medium text-[#1A1A1A]">Quality Guaranteed</h3>
                <p className="text-sm text-[#6B6B6B] mt-1">
                  All parts meet or exceed OEM specifications with full warranty coverage
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#003A70]/10 flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5 text-[#003A70]" />
              </div>
              <div>
                <h3 className="font-medium text-[#1A1A1A]">Fast Delivery</h3>
                <p className="text-sm text-[#6B6B6B] mt-1">
                  Free delivery on orders over ₹500, with next-day options available
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#003A70]/10 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-[#003A70]" />
              </div>
              <div>
                <h3 className="font-medium text-[#1A1A1A]">Expert Support</h3>
                <p className="text-sm text-[#6B6B6B] mt-1">
                  Our knowledgeable team is here to help you find the right parts
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#003A70]/10 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-[#003A70]" />
              </div>
              <div>
                <h3 className="font-medium text-[#1A1A1A]">Trusted by Thousands</h3>
                <p className="text-sm text-[#6B6B6B] mt-1">
                  Join our community of satisfied customers across India
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-[#003A70]">500K+</p>
            <p className="text-sm text-[#6B6B6B]">Parts in Stock</p>
          </div>
          <div className="bg-white rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-[#003A70]">100K+</p>
            <p className="text-sm text-[#6B6B6B]">Happy Customers</p>
          </div>
          <div className="bg-white rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-[#003A70]">4.8★</p>
            <p className="text-sm text-[#6B6B6B]">Customer Rating</p>
          </div>
          <div className="bg-white rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-[#003A70]">24/7</p>
            <p className="text-sm text-[#6B6B6B]">Online Support</p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="bg-white rounded-xl overflow-hidden">
          <Link
            to={createPageUrl('Support')}
            className="flex items-center justify-between p-4 hover:bg-[#F4F4F4] border-b border-gray-100"
          >
            <span className="font-medium text-[#1A1A1A]">Contact Us</span>
            <ChevronRight className="w-5 h-5 text-[#6B6B6B]" />
          </Link>
          <Link
            to={createPageUrl('Terms')}
            className="flex items-center justify-between p-4 hover:bg-[#F4F4F4] border-b border-gray-100"
          >
            <span className="font-medium text-[#1A1A1A]">Terms & Conditions</span>
            <ChevronRight className="w-5 h-5 text-[#6B6B6B]" />
          </Link>
          <Link
            to={createPageUrl('Privacy')}
            className="flex items-center justify-between p-4 hover:bg-[#F4F4F4]"
          >
            <span className="font-medium text-[#1A1A1A]">Privacy Policy</span>
            <ChevronRight className="w-5 h-5 text-[#6B6B6B]" />
          </Link>
        </div>

        {/* Copyright */}
        <div className="text-center py-4">
          <p className="text-xs text-[#6B6B6B]">
            © 2024 BICA. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}