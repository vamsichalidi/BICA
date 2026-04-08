import React from 'react';
import AppHeader from '@/components/app/AppHeader';

export default function AppTerms() {
  return (
    <div className="w-full h-screen bg-[#F4F4F4] flex flex-col">
      <AppHeader title="Terms & Conditions" />
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="bg-white rounded-2xl p-4 space-y-5 mb-6">
          <div>
            <p className="text-xs text-[#6B6B6B] mb-3">Last updated: January 2024</p>
            <p className="text-xs text-[#1A1A1A] leading-relaxed">
              Welcome to BICA. By accessing and using our website and services, you agree to be bound by these Terms and Conditions. Please read them carefully before making any purchase.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-sm mb-2">1. General</h2>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              These terms apply to all users of the BICA website and mobile application. We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting to our website.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-sm mb-2">2. Products & Pricing</h2>
            <p className="text-xs text-[#6B6B6B] leading-relaxed mb-2">
              All prices shown are in INR and include GST where applicable. We strive to ensure all pricing is accurate, but errors may occasionally occur. We reserve the right to correct any pricing errors and cancel orders placed at incorrect prices.
            </p>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              Product availability is subject to change without notice. Images are for illustration purposes only and may differ from actual products.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-sm mb-2">3. Orders & Payment</h2>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              When you place an order, you will receive an email confirmation. This does not guarantee acceptance of your order. We reserve the right to refuse or cancel any order for reasons including but not limited to: product availability, errors in pricing or product information, or suspected fraud.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-sm mb-2">4. Delivery</h2>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              Delivery times are estimates only and are not guaranteed. We are not liable for delays caused by events outside our control. Risk of loss and damage passes to you upon delivery to the specified address.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-sm mb-2">5. Returns & Refunds</h2>
            <p className="text-xs text-[#6B6B6B] leading-relaxed mb-2">
              You have 30 days from receipt to return unused items in their original packaging for a full refund. Items must be in resaleable condition. Return shipping costs are the responsibility of the customer unless the item is faulty or incorrect.
            </p>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              Faulty items may be returned at any time within the warranty period. Please contact customer service to arrange returns.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-sm mb-2">6. Warranty</h2>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              All products come with manufacturer warranty. Warranty periods vary by product and manufacturer. Warranty does not cover damage caused by improper installation, misuse, or normal wear and tear.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-sm mb-2">7. Limitation of Liability</h2>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              To the maximum extent permitted by law, BICA shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of our products or services.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-sm mb-2">8. Vehicle Compatibility</h2>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              While we make every effort to ensure compatibility information is accurate, it is ultimately the customer's responsibility to verify that products are suitable for their vehicle before purchase.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-sm mb-2">9. Contact Information</h2>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              For any questions regarding these terms, please contact us at:<br />
              Email: legal@bica.com<br />
              Phone: 1800 123 4567
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}