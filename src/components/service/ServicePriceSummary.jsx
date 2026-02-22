import React, { useState } from 'react';
import { Car, Home, Building2, CalendarDays, ShoppingCart, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BookSlotModal from '@/components/service/BookSlotModal';
import { useCartContext } from '@/components/cart/CartContext';
import { getOrCreateCart } from '@/components/cart/useCart';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const COMBO_NAMES = {
  basic:   'Basic – Essential Engine',
  smart:   'Smart – Most Popular',
  proLite: 'Pro Lite – Premium Home',
  pro:     'Pro – Garage Only',
};

async function getOrCreateCustomerId() {
  const existing = localStorage.getItem('bica_customer_id');
  if (existing) return existing;
  const customer = await base44.entities.Customer.create({ fullName: 'Guest', phone: '', email: '' });
  localStorage.setItem('bica_customer_id', customer.id);
  window.dispatchEvent(new Event('bica_customer_changed'));
  return customer.id;
}

export default function ServicePriceSummary({
  vehicle, selectedCombo, isHomeService,
  selectedAddOnItems, comboPrice, totalPrice,
  serviceComboId, vehicleId,
}) {
  const [showModal, setShowModal] = useState(false);
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();
  const { setCustomerId, refreshCart } = useCartContext();

  const isGarageOnly  = selectedCombo === 'pro';
  const homeIncluded  = selectedCombo === 'proLite';
  const serviceMode   = isGarageOnly
    ? 'Garage Service'
    : homeIncluded
    ? 'Home Service (included)'
    : isHomeService
    ? 'Home Service (+₹299)'
    : 'Garage / Drop-in';

  return (
    <div className="bg-[#003A70] text-white rounded-2xl p-6 shadow-2xl">
      <h3 className="font-bold text-lg mb-5 text-[#FFD100]">Price Summary</h3>

      {/* Vehicle */}
      <div className="flex items-start gap-3 mb-4 pb-4 border-b border-white/20">
        <Car className="w-4 h-4 mt-0.5 shrink-0 text-[#FFD100]" />
        <div>
          <p className="text-xs text-white/50 mb-0.5">Vehicle</p>
          <p className="font-semibold text-sm">{vehicle.make} {vehicle.model}</p>
          <p className="text-xs text-white/60">{vehicle.fuel} · {vehicle.engineCC} cc</p>
        </div>
      </div>

      {/* Combo line */}
      <div className="flex justify-between items-start text-sm mb-2">
        <span className="text-white/70 flex-1 pr-2">{COMBO_NAMES[selectedCombo]}</span>
        <span className="font-semibold shrink-0">₹{comboPrice?.toLocaleString('en-IN')}</span>
      </div>

      {/* Service mode */}
      <div className="flex items-center gap-1.5 mb-4 text-xs text-white/50">
        {(isGarageOnly || !isHomeService) ? <Building2 className="w-3 h-3" /> : <Home className="w-3 h-3" />}
        {serviceMode}
      </div>

      {/* Add-ons */}
      {selectedAddOnItems.length > 0 && (
        <div className="border-t border-white/20 pt-3 mb-3 space-y-2">
          <p className="text-xs text-white/50 mb-2">Add-ons</p>
          {selectedAddOnItems.map(addon => (
            <div key={addon.id} className="flex justify-between text-sm">
              <span className="text-white/70 flex-1 pr-2 truncate">{addon.label}</span>
              <span className="font-medium shrink-0">₹{addon.price.toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>
      )}

      {/* Total */}
      <div className="border-t border-white/20 pt-4 flex justify-between items-center mb-6">
        <span className="font-bold text-base">Total</span>
        <span className="text-2xl font-bold text-[#FFD100]">₹{totalPrice?.toLocaleString('en-IN')}</span>
      </div>

      {/* CTAs */}
      <div className="space-y-3">
        <Button
          onClick={async () => {
            setAdding(true);
            try {
              const cid = await getOrCreateCustomerId();
              setCustomerId(cid);
              const cart = await getOrCreateCart(cid);
              const mode = isGarageOnly ? 'garage' : isHomeService ? 'home' : 'garage';
              const vType = vehicle?.vehicleType || vehicle?.vehicle_type || 'car';
              const homeFee = mode === 'home' ? (vType === 'bike' ? 99 : 299) : 0;
              const unitPrice = comboPrice || totalPrice;
              const lineTotal = unitPrice + homeFee;
              const comboRef = serviceComboId || selectedCombo;
              const vId = vehicleId || '';
              // Avoid duplicates
              const existing = await base44.entities.CartItem.filter({ cartId: cart.id, itemType: 'service_combo', serviceComboId: comboRef, vehicleId: vId });
              if (existing.length > 0) {
                await base44.entities.CartItem.update(existing[0].id, { unitPrice, homeFee, serviceMode: mode, lineTotal, title: `${COMBO_NAMES[selectedCombo]} — ${vehicle.make} ${vehicle.model}` });
              } else {
                await base44.entities.CartItem.create({ cartId: cart.id, itemType: 'service_combo', title: `${COMBO_NAMES[selectedCombo]} — ${vehicle.make} ${vehicle.model}`, unitPrice, qty: 1, lineTotal, serviceComboId: comboRef, vehicleId: vId, serviceMode: mode, homeFee });
              }
              // Sync customerId into context (triggers cart refetch via customerId state change)
              setCustomerId(cid);
              // Also explicitly refresh cart items
              if (refreshCart) refreshCart();
              toast.success('Added to cart!');
              navigate(createPageUrl('UnifiedCart'));
            } catch (err) {
              toast.error(err.message || 'Failed to add to cart');
            } finally {
              setAdding(false);
            }
          }}
          disabled={adding}
          className="w-full bg-[#FFD100] text-[#003A70] hover:bg-[#e6bc00] font-bold min-h-[48px] h-12 text-base"
        >
          {adding ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Adding…</> : <><ShoppingCart className="w-4 h-4 mr-2" />Add to Cart</>}
        </Button>
        <Button onClick={() => setShowModal(true)} variant="outline" className="w-full border-white/30 text-white hover:bg-white/10 h-10 text-sm">
          <CalendarDays className="w-4 h-4 mr-2" />
          Book Slot Instead
        </Button>
      </div>

      {showModal && (
        <BookSlotModal
          vehicle={vehicle}
          selectedCombo={selectedCombo}
          isHomeService={isHomeService}
          selectedAddOnItems={selectedAddOnItems}
          totalPrice={totalPrice}
          onClose={() => setShowModal(false)}
        />
      )}

      <p className="text-xs text-white/40 text-center mt-4">
        *Final price confirmed after inspection. Add-ons marked "starting" depend on model.
      </p>
    </div>
  );
}