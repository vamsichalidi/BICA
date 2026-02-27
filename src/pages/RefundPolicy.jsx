import React from 'react';
import TopHeader from '@/components/navigation/TopHeader';

export default function RefundPolicy() {
  return (
    <div className="min-h-screen bg-[#F4F6F9]">
      <TopHeader title="Refund & Cancellation Policy" showBack={true} />
      <div className="px-4 py-5">
        <div className="bg-white rounded-xl p-4 space-y-6">
          <div>
            <p className="text-sm text-[#6B6B6B] mb-4">Last updated: February 2026</p>
            <p className="text-sm text-[#1A1A1A] leading-relaxed">
              This policy covers refunds and cancellations for both BICA Service Bookings and Auto Parts orders placed via bica.co.in.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#0F2D4D] text-lg mb-2">Service Bookings — Cancellation</h2>
            <ul className="text-sm text-[#555] list-disc pl-5 space-y-1.5 leading-relaxed">
              <li>Cancellations made more than 24 hours before the appointment are fully refunded.</li>
              <li>Cancellations within 24 hours may be subject to a ₹200 cancellation fee.</li>
              <li>No-shows without prior notice are non-refundable.</li>
              <li>BICA reserves the right to cancel bookings due to unavailability. In such cases, a full refund is issued.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-[#0F2D4D] text-lg mb-2">Service Bookings — Refunds</h2>
            <p className="text-sm text-[#555] leading-relaxed">
              If the service is not performed to a satisfactory standard, contact us within 48 hours of completion. We will review the complaint and arrange a re-service or partial refund as appropriate.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#0F2D4D] text-lg mb-2">Auto Parts — Returns & Refunds</h2>
            <ul className="text-sm text-[#555] list-disc pl-5 space-y-1.5 leading-relaxed">
              <li>Unused parts in original packaging may be returned within 7 days of delivery.</li>
              <li>Parts that have been installed, damaged, or altered are not eligible for return.</li>
              <li>Incorrect or defective items will be replaced or refunded in full, including return shipping.</li>
              <li>Refunds are processed within 5–7 business days of receiving the returned item.</li>
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-[#0F2D4D] text-lg mb-2">How to Request a Refund</h2>
            <p className="text-sm text-[#555] leading-relaxed">
              Contact us at <a href="mailto:support@bica.co.in" className="text-[#1E5EFF]">support@bica.co.in</a> or call <a href="tel:+917306777879" className="text-[#1E5EFF]">+91 7306777879</a> with your order or booking reference number. We aim to respond within 24 hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}