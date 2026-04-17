import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { X, Car, ArrowRight, CheckCircle2, Loader2, AlertCircle, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';

export default function VehiclePriceModal({ isOpen, onClose, onVehicleFound, pendingCombo }) {
  const [reg, setReg] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [foundVehicle, setFoundVehicle] = useState(null);
  const [manualCC, setManualCC] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setLoading(false);
      setReg('');
      setError(null);
      setFoundVehicle(null);
      setManualCC('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clean = reg.trim().toUpperCase().replace(/[\s\-]/g, '');
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await base44.functions.invoke('vehicleLookup', { reg: clean });
      const data = res.data;
      if (data?.ok && data.make) {
        setFoundVehicle({
          make: data.make,
          model: data.model,
          fuel: data.fuel,
          engineCC: data.engine_cc,
          year: data.year,
          vehicleType: data.type || 'car',
          regNumber: clean,
        });
        setLoading(false);
      } else {
        setError("Vehicle not found. Please try again or enter details manually.");
        setLoading(false);
      }
    } catch (err) {
      setError("Lookup failed. Please try again.");
      setLoading(false);
    }
  };

  const needsCC = foundVehicle && !foundVehicle.engineCC;

  const handleConfirm = () => {
    if (!foundVehicle) return;
    if (needsCC) {
      if (!manualCC) return;
      onVehicleFound({ ...foundVehicle, engineCC: parseInt(manualCC) });
    } else {
      onVehicleFound(foundVehicle);
    }
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={!loading ? onClose : undefined} />

      {/* Sheet */}
      <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl p-6 pb-8 sm:pb-6 z-10">
        {/* Handle bar (mobile) */}
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5 sm:hidden" />

        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1">
            <X className="w-5 h-5" />
          </button>

        {/* Icon */}
        <div className="w-12 h-12 bg-[#003A70]/10 rounded-2xl flex items-center justify-center mb-4">
          {loading ? <Loader2 className="w-6 h-6 text-[#003A70] animate-spin" /> : <Car className="w-6 h-6 text-[#003A70]" />}
        </div>

        <h2 className="text-xl font-bold text-[#1A1A1A] mb-1">
          {loading ? 'Fetching your vehicle\u2026' : 'Get Exact Price'}
        </h2>
        {pendingCombo && !loading && (
          <p className="text-sm text-[#003A70] font-medium mb-3">for {pendingCombo}</p>
        )}
        {loading && (
          <p className="text-sm text-[#6B6B6B] mb-4">Looking up {reg} \u2014 this takes a few seconds</p>
        )}
        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2 mb-3">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Vehicle found — green confirmation card */}
        {foundVehicle && !loading && (
          <div className="mb-4">
            <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                <p className="text-sm font-bold text-green-800">Vehicle Found!</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Make', value: foundVehicle.make },
                  { label: 'Model', value: foundVehicle.model },
                  { label: 'Year', value: foundVehicle.year ? String(foundVehicle.year) : null },
                  { label: 'Fuel', value: foundVehicle.fuel },
                  { label: 'Engine CC', value: foundVehicle.engineCC ? `${foundVehicle.engineCC} cc` : null },
                  { label: 'Type', value: foundVehicle.vehicleType ? (foundVehicle.vehicleType === 'bike' ? '🏍️ Bike' : '🚗 Car') : null },
                ].filter(f => f.value).map(({ label, value }) => (
                  <div key={label} className="bg-white rounded-xl px-3 py-2">
                    <p className="text-xs text-green-600 mb-0.5">{label}</p>
                    <p className="font-semibold text-[#1A1A1A] text-sm">{value || <span className="text-amber-500">Not found</span>}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-green-700 mt-2">Reg: {foundVehicle.regNumber}</p>
            </div>

            {/* CC missing — ask user */}
            {needsCC && (
              <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3">
                <p className="text-sm font-semibold text-amber-800 mb-2 flex items-center gap-1.5">
                  <Wrench className="w-4 h-4" /> Please enter your engine size (CC)
                </p>
                <input
                  type="number"
                  value={manualCC}
                  onChange={e => setManualCC(e.target.value)}
                  placeholder="e.g. 1197"
                  className="w-full h-10 border-2 border-amber-200 rounded-xl px-3 text-sm font-bold text-[#1A1A1A] focus:outline-none focus:border-amber-400"
                />
              </div>
            )}

            <Button
              onClick={handleConfirm}
              disabled={needsCC && !manualCC}
              className="w-full h-12 mt-3 bg-green-600 hover:bg-green-700 text-white font-bold text-base rounded-xl flex items-center justify-center gap-2 disabled:opacity-40"
            >
              <CheckCircle2 className="w-4 h-4" /> Confirm &amp; See Prices
            </Button>
          </div>
        )}

        {!foundVehicle && !loading && (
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

        {!foundVehicle && (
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
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Fetching vehicle\u2026</>
                : <>See My Price <ArrowRight className="w-4 h-4" /></>}
            </Button>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}