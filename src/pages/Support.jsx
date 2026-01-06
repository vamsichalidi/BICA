import React, { useState } from 'react';
import { Phone, Mail, MessageCircle, Clock, ChevronDown, ChevronUp, MapPin, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import TopHeader from '@/components/navigation/TopHeader';

const FAQ_ITEMS = [
  {
    question: 'How do I track my order?',
    answer: 'You can track your order by going to My Account > My Orders and selecting your order. You\'ll see real-time tracking information once your order has been dispatched.'
  },
  {
    question: 'What is your return policy?',
    answer: 'We offer a 30-day return policy on all unused items in their original packaging. Simply contact our support team to initiate a return. Refunds are processed within 5-7 business days.'
  },
  {
    question: 'How do I find parts for my vehicle?',
    answer: 'Enter your vehicle registration number on the homepage or use the manual vehicle selector to add your car. Once added, we\'ll show you compatible parts automatically.'
  },
  {
    question: 'Do you offer free delivery?',
    answer: 'Yes! We offer free standard delivery on all orders over £50. Express and next-day delivery options are available at additional cost.'
  },
  {
    question: 'How can I check if a part fits my car?',
    answer: 'Each product page shows fitment information. Add your vehicle to your account and look for the "Fits your vehicle" badge on compatible products.'
  },
];

export default function Support() {
  const [openFaq, setOpenFaq] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    orderNumber: '',
    message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission
    alert('Message sent! We\'ll get back to you within 24 hours.');
    setFormData({ name: '', email: '', orderNumber: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Help & Support" showBack={true} />

      <div className="px-4 py-5 space-y-5">
        {/* Contact Options */}
        <div className="bg-white rounded-xl p-4">
          <h2 className="font-semibold text-[#1A1A1A] mb-4">Contact Us</h2>
          <div className="space-y-3">
            <a 
              href="tel:08001234567"
              className="flex items-center gap-3 p-3 bg-[#F4F4F4] rounded-lg hover:bg-gray-200 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-[#003A70] flex items-center justify-center">
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-[#1A1A1A]">Call Us</p>
                <p className="text-sm text-[#6B6B6B]">0800 123 4567</p>
              </div>
            </a>
            
            <a 
              href="mailto:support@bica.com"
              className="flex items-center gap-3 p-3 bg-[#F4F4F4] rounded-lg hover:bg-gray-200 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-[#003A70] flex items-center justify-center">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-[#1A1A1A]">Email Us</p>
                <p className="text-sm text-[#6B6B6B]">support@bica.com</p>
              </div>
            </a>
            
            <div className="flex items-center gap-3 p-3 bg-[#F4F4F4] rounded-lg">
              <div className="w-10 h-10 rounded-full bg-[#003A70] flex items-center justify-center">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-[#1A1A1A]">Opening Hours</p>
                <p className="text-sm text-[#6B6B6B]">Mon-Sat: 8am-8pm, Sun: 10am-4pm</p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-[#003A70]" />
            <h2 className="font-semibold text-[#1A1A1A]">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-2">
            {FAQ_ITEMS.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-[#F4F4F4] transition-colors"
                >
                  <span className="font-medium text-[#1A1A1A] pr-4">{item.question}</span>
                  {openFaq === index ? (
                    <ChevronUp className="w-5 h-5 text-[#6B6B6B] shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#6B6B6B] shrink-0" />
                  )}
                </button>
                {openFaq === index && (
                  <div className="px-4 pb-4">
                    <p className="text-sm text-[#6B6B6B]">{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <MessageCircle className="w-5 h-5 text-[#003A70]" />
            <h2 className="font-semibold text-[#1A1A1A]">Send Us a Message</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">Your Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="orderNumber">Order Number (optional)</Label>
              <Input
                id="orderNumber"
                value={formData.orderNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, orderNumber: e.target.value }))}
                className="mt-1"
                placeholder="BICA-XXXXX"
              />
            </div>
            <div>
              <Label htmlFor="message">Your Message</Label>
              <Textarea
                id="message"
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                className="mt-1 min-h-[120px]"
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full h-11 bg-[#003A70] hover:bg-[#002855] text-white font-semibold"
            >
              Send Message
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}