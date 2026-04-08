import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function WebsiteHome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#003A70] to-[#002147] flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center space-y-8">
        
        {/* Logo and Title */}
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2">
            <span className="text-white font-extrabold text-5xl tracking-tight">BICA</span>
            <span className="text-[#FFD100] font-extrabold text-6xl" style={{ lineHeight: 1 }}>.</span>
          </div>
          <h1 className="text-4xl font-bold text-white">Vehicle Service App</h1>
          <p className="text-xl text-white/80">Book your bike and car service easily</p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-white">
            <div className="text-3xl mb-2">⚙️</div>
            <h3 className="font-semibold mb-1">Expert Service</h3>
            <p className="text-sm text-white/70">Professional technicians</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-white">
            <div className="text-3xl mb-2">🏠</div>
            <h3 className="font-semibold mb-1">Home Service</h3>
            <p className="text-sm text-white/70">Service at your doorstep</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-white">
            <div className="text-3xl mb-2">⏰</div>
            <h3 className="font-semibold mb-1">Easy Booking</h3>
            <p className="text-sm text-white/70">Quick and convenient</p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="space-y-4 pt-4">
          <Button
            onClick={() => navigate('/app/home')}
            className="w-full bg-[#FFD100] text-[#003A70] font-semibold text-lg h-14 rounded-lg hover:bg-[#FFC700] transition-all"
          >
            Book Service Now
          </Button>
          <p className="text-white/60 text-sm">Start your booking in seconds</p>
        </div>

      </div>
    </div>
  );
}