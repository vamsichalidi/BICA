import React from 'react';
import TopHeader from '@/components/navigation/TopHeader';

export default function ShippingPolicy() {
  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Shipping Policy" showBack={true} />
      <div className="px-4 py-5">
        <div className="bg-white rounded-xl p-4 space-y-6">
          <div>
            <p className="text-sm text-[#6B6B6B] mb-4">Last updated: February 2026</p>
            <p className="text-sm text-[#1A1A1A] leading-relaxed">
              This Shipping Policy covers the delivery of auto parts ordered through the BICA platform. Service bookings (doorstep & garage) are governed by our Terms & Conditions.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">1. Delivery Areas</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              We currently deliver parts within Vijayawada, Andhra Pradesh. Delivery to additional cities will be announced on our website. Please check availability at checkout.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">2. Delivery Timeframes</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              Orders placed before 12:00 PM on business days are typically dispatched the same day. Standard delivery is 1–3 business days depending on your location. Express delivery options may be available at checkout.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">3. Delivery Charges</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              Delivery charges are calculated at checkout based on order value and delivery location. Free delivery may be available on qualifying orders. Any applicable charges will be clearly shown before you confirm your order.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">4. Order Tracking</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              Once your order is dispatched, you will receive an update via SMS or WhatsApp with tracking information. You can also track your order from the My Orders section in the app.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">5. Failed Deliveries</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              If delivery is unsuccessful due to an incorrect address or no one being available to receive the parcel, our team will contact you to rearrange. Re-delivery charges may apply.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">6. Damaged or Missing Items</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              If your order arrives damaged or with missing items, please contact us within 48 hours of delivery at support@bica.co.in or call +91 9000177879. We will arrange a replacement or refund as appropriate.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">7. Contact</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              For shipping-related queries:<br />
              Email: support@bica.co.in<br />
              Phone: +91 9000177879
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}