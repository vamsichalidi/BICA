import React from 'react';
import { Phone, Mail, MessageCircle } from 'lucide-react';

export default function ContactSection() {
  return (
    <section className="bg-[#F4F6F9] border-t border-[#dde3ed] py-10 sm:py-14 px-4">
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2D4D]">Need Help? Contact BICA</h2>
        <p className="text-sm text-[#555]">We're here to help with service bookings, parts queries, and more.</p>

        <div className="flex flex-col sm:flex-row justify-center gap-4 text-sm">
          <div className="flex items-center justify-center gap-2 text-[#333]">
            <Phone className="w-4 h-4 text-[#1E5EFF] shrink-0" />
            <span>+91 7306777879</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-[#333]">
            <Mail className="w-4 h-4 text-[#1E5EFF] shrink-0" />
            <span>support@bica.co.in</span>
          </div>
          <div className="flex items-center justify-center gap-2 text-[#333]">
            <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
            <span>WhatsApp support available</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <a
            href="tel:+917306777879"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-[#0F2D4D] text-white font-semibold rounded-xl text-sm hover:bg-[#1a3f6b] transition-colors"
          >
            <Phone className="w-4 h-4" />
            Call Now
          </a>
          <a
            href="https://wa.me/917306777879"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-[#25D366] text-white font-semibold rounded-xl text-sm hover:bg-[#1ebe5a] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Us
          </a>
        </div>
      </div>
    </section>
  );
}