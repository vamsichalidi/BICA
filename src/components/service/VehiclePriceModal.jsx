import React, { useState, useEffect } from 'react';
import { X, Car, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function VehiclePriceModal({ isOpen, onClose, onSubmit, pendingCombo }) {
  const [reg, setReg] = useState('');
  const [loading, setLoading] = useState(false);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setLoading(false);
      setReg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = reg.trim().toUpperCase().replace(/[\s\-]/g, '');
    if (!clean) return;
    setLoading(true);
    // Trigger lookup — parent (CarServiceCombos) will close modal via handleVehicleFound → setModalOpen(false)
    onSubmit(clean);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={!loading ? onClose : undefined} />

      {/* Sheet */}
      <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl p-6 pb-8 sm:pb-6 z-10">
        {/* Handle bar (mobile) */}
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5 sm:hidden" />

        {!loading && (
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1">
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Icon */}
        <div className="w-12 h-12 bg-[#003A70]/10 rounded-2xl flex items-center justify-center mb-4">
          {loading ? <Loader2 className="w-6 h-6 text-[#003A70] animate-spin" /> : <Car className="w-6 h-6 text-[#003A70]" />}
        </div>

        <h2 className="text-xl font-bold text-[#1A1A1A] mb-1">
          {loading ? 'Fetching your vehicle…' : 'Get Exact Price'}
        </h2>
        {pendingCombo && !loading && (
          <p className="text-sm text-[#003A70] font-medium mb-3">for {pendingCombo}</p>
        )}
        {loading && (
          <p className="text-sm text-[#6B6B6B] mb-4">Looking up {reg} — this takes a few seconds</p>
        )}

        {!loading && (
          <>
            <p className="text-sm text-[#6B6B6B] mb-4 leading-relaxed">
              Enter your vehicle number to:
            </p>
            <ul className="space-y-2 mb-6">
              {[
                'See exact price for your vehicle',
                'Check service compatibility',
                'Book instantly',
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-[#1A1A1A]">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            autoFocus
            type="text"
            value={reg}
            onChange={e => setReg(e.target.value.toUpperCase())}
            placeholder="e.g. AP28CJ5678"
            disabled={loading}
            className="w-full h-12 border-2 border-gray-200 rounded-xl px-4 text-center text-lg font-bold tracking-widest text-[#003A70] uppercase placeholder:text-gray-300 placeholder:font-normal placeholder:tracking-normal focus:outline-none focus:border-[#003A70] transition-colors disabled:opacity-50 disabled:bg-gray-50"
            maxLength={11}
          />
          <Button
            type="submit"
            disabled={reg.trim().length < 4 || loading}
            className="w-full h-12 bg-[#003A70] hover:bg-[#002855] text-white font-bold text-base rounded-xl flex items-center justify-center gap-2 disabled:opacity-40"
          >
            {loading
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Fetching vehicle…</>
              : <>See My Price <ArrowRight className="w-4 h-4" /></>}
          </Button>
        </form>
      </div>
    </div>
  );
}