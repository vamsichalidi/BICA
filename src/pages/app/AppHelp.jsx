import React, { useState } from 'react';
import { Phone, Mail, Clock, ChevronDown, ChevronUp, HelpCircle, MessageCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import AppHeader from '@/components/app/AppHeader';

const FAQ_ITEMS = [
  { question: 'How do I track my order?', answer: 'You can track your order by going to My Orders and selecting your order. You\'ll see real-time tracking information once dispatched.' },
  { question: 'What is your return policy?', answer: 'We offer a 30-day return policy on all unused items in original packaging. Contact support to initiate a return. Refunds process within 5-7 business days.' },
  { question: 'How do I find parts for my vehicle?', answer: 'Enter your vehicle registration number or use manual vehicle selector. Once added, we\'ll show you compatible parts automatically.' },
  { question: 'Do you offer free delivery?', answer: 'Yes! Free standard delivery on orders over £50. Express and next-day options available at additional cost.' },
  { question: 'How can I check if a part fits my car?', answer: 'Each product page shows fitment info. Add your vehicle and look for the "Fits your vehicle" badge on compatible products.' },
];

export default function AppHelp() {
  const [openFaq, setOpenFaq] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', orderNumber: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Message sent! We\'ll get back to you within 24 hours.');
    setFormData({ name: '', email: '', orderNumber: '', message: '' });
  };

  return (
    <div className="w-full h-screen bg-[#F4F4F4] flex flex-col">
      <AppHeader title="Help & Support" />
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        
        {/* Contact Options */}
        <div className="bg-white rounded-2xl p-4">
          <h2 className="font-semibold text-[#1A1A1A] mb-3 text-sm">Contact Us</h2>
          <div className="space-y-2">
            <a href="tel:08001234567" className="flex items-center gap-3 p-3 bg-[#F4F4F4] rounded-xl active:bg-gray-200 transition-colors">
              <div className="w-10 h-10 rounded-full bg-[#003A70] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-[#1A1A1A] text-sm">Call Us</p>
                <p className="text-xs text-[#6B6B6B]">1800 123 4567</p>
              </div>
            </a>
            
            <a href="mailto:info@bica.co.in" className="flex items-center gap-3 p-3 bg-[#F4F4F4] rounded-xl active:bg-gray-200 transition-colors">
              <div className="w-10 h-10 rounded-full bg-[#003A70] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-[#1A1A1A] text-sm">Email Us</p>
                <p className="text-xs text-[#6B6B6B]">info@bica.co.in</p>
              </div>
            </a>
            
            <div className="flex items-center gap-3 p-3 bg-[#F4F4F4] rounded-xl">
              <div className="w-10 h-10 rounded-full bg-[#003A70] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-[#1A1A1A] text-sm">Opening Hours</p>
                <p className="text-xs text-[#6B6B6B]">Mon-Sat: 8am-8pm, Sun: 10am-4pm</p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <HelpCircle className="w-5 h-5 text-[#003A70]" />
            <h2 className="font-semibold text-[#1A1A1A] text-sm">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-2">
            {FAQ_ITEMS.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full flex items-center justify-between p-3 text-left hover:bg-[#F4F4F4] transition-colors"
                >
                  <span className="font-medium text-[#1A1A1A] text-xs pr-2">{item.question}</span>
                  {openFaq === index ? <ChevronUp className="w-4 h-4 text-[#6B6B6B] shrink-0" /> : <ChevronDown className="w-4 h-4 text-[#6B6B6B] shrink-0" />}
                </button>
                {openFaq === index && (
                  <div className="px-3 pb-3">
                    <p className="text-xs text-[#6B6B6B]">{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <MessageCircle className="w-5 h-5 text-[#003A70]" />
            <h2 className="font-semibold text-[#1A1A1A] text-sm">Send Us a Message</h2>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-xs font-medium text-[#1A1A1A] block mb-1">Your Name</label>
              <Input value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="Your name" className="h-10" required />
            </div>
            <div>
              <label className="text-xs font-medium text-[#1A1A1A] block mb-1">Email Address</label>
              <Input type="email" value={formData.email} onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))} placeholder="your@email.com" className="h-10" required />
            </div>
            <div>
              <label className="text-xs font-medium text-[#1A1A1A] block mb-1">Order Number (optional)</label>
              <Input value={formData.orderNumber} onChange={(e) => setFormData(prev => ({ ...prev, orderNumber: e.target.value }))} placeholder="BICA-XXXXX" className="h-10" />
            </div>
            <div>
              <label className="text-xs font-medium text-[#1A1A1A] block mb-1">Your Message</label>
              <Textarea value={formData.message} onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))} placeholder="Your message" className="min-h-[100px] text-sm" required />
            </div>
            <button type="submit" className="w-full h-11 bg-[#003A70] hover:bg-[#002855] text-white font-semibold rounded-lg">
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}