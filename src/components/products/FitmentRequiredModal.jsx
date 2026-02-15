import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

export default function FitmentRequiredModal({ open, onOpenChange, product, onContinue, onSelectVehicle }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-yellow-100 rounded-full">
              <AlertCircle className="w-6 h-6 text-yellow-600" />
            </div>
            <DialogTitle>Confirm Compatibility</DialogTitle>
          </div>
          <DialogDescription>
            Please select your vehicle to confirm this part fits before adding to cart.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-[#F4F4F4] rounded-lg p-4 my-4">
          <p className="text-sm font-semibold text-[#1A1A1A]">{product?.name}</p>
          <p className="text-xs text-[#6B6B6B] mt-1">{product?.product_code}</p>
        </div>

        <DialogFooter className="flex gap-2 sm:flex-row">
          <Button
            variant="outline"
            onClick={() => onContinue()}
            className="flex-1"
          >
            Continue without fitment check
          </Button>
          <Button
            onClick={() => onSelectVehicle()}
            className="flex-1 bg-[#003A70] hover:bg-[#002855]"
          >
            Enter Vehicle
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}