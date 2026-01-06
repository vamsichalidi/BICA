import React from 'react';
import TopHeader from '@/components/navigation/TopHeader';

export default function Privacy() {
  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Privacy Policy" showBack={true} />

      <div className="px-4 py-5">
        <div className="bg-white rounded-xl p-4 space-y-6">
          <div>
            <p className="text-sm text-[#6B6B6B] mb-4">Last updated: January 2024</p>
            <p className="text-sm text-[#1A1A1A] leading-relaxed">
              At BICA, we are committed to protecting your privacy and personal data. This Privacy Policy explains how we collect, use, and safeguard your information when you use our website and services.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">1. Information We Collect</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed mb-2">
              <strong>Personal Information:</strong> When you create an account or place an order, we collect your name, email address, phone number, delivery address, and payment information.
            </p>
            <p className="text-sm text-[#6B6B6B] leading-relaxed mb-2">
              <strong>Vehicle Information:</strong> When you add a vehicle to your account, we store registration details, make, model, year, and engine specifications.
            </p>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              <strong>Usage Data:</strong> We automatically collect information about how you interact with our website, including pages visited, search queries, and products viewed.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">2. How We Use Your Information</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              We use your information to:
            </p>
            <ul className="text-sm text-[#6B6B6B] list-disc pl-5 mt-2 space-y-1">
              <li>Process and fulfill your orders</li>
              <li>Provide customer support</li>
              <li>Send order updates and delivery notifications</li>
              <li>Improve our products and services</li>
              <li>Send marketing communications (with your consent)</li>
              <li>Prevent fraud and maintain security</li>
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">3. Sharing Your Information</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              We may share your information with:
            </p>
            <ul className="text-sm text-[#6B6B6B] list-disc pl-5 mt-2 space-y-1">
              <li>Delivery partners to fulfill your orders</li>
              <li>Payment processors to handle transactions</li>
              <li>Service providers who assist our operations</li>
              <li>Legal authorities when required by law</li>
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">4. Cookies & Tracking</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              We use cookies and similar technologies to enhance your experience, remember your preferences, and analyze site traffic. You can manage cookie preferences through your browser settings.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">5. Data Security</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              We implement industry-standard security measures to protect your data, including encryption, secure servers, and regular security audits. However, no method of transmission over the internet is 100% secure.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">6. Your Rights</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              Under applicable data protection laws, you have the right to:
            </p>
            <ul className="text-sm text-[#6B6B6B] list-disc pl-5 mt-2 space-y-1">
              <li>Access your personal data</li>
              <li>Correct inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Object to processing of your data</li>
              <li>Request data portability</li>
              <li>Withdraw consent at any time</li>
            </ul>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">7. Data Retention</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              We retain your personal data for as long as necessary to provide our services and comply with legal obligations. You can request deletion of your account and associated data at any time.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">8. Children's Privacy</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              Our services are not directed at individuals under 18 years of age. We do not knowingly collect personal information from children.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">9. Changes to This Policy</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on our website and updating the "Last updated" date.
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-[#1A1A1A] text-lg mb-2">10. Contact Us</h2>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              For any questions or concerns about this Privacy Policy, please contact our Data Protection Officer at:<br />
              Email: privacy@bica.com<br />
              Phone: 1800 123 4567<br />
              Address: BICA Pvt Ltd, 123 Auto Street, Mumbai, India
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}