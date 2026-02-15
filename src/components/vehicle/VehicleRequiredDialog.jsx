import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Car } from 'lucide-react';

export default function VehicleRequiredDialog({ open, onOpenChange }) {
  const navigate = useNavigate();

  const handleEnterReg = () => {
    onOpenChange(false);
    navigate(createPageUrl('VehicleSelection'));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto w-12 h-12 rounded-full bg-[#003A70]/10 flex items-center justify-center mb-4">
            <Car className="w-6 h-6 text-[#003A70]" />
          </div>
          <DialogTitle className="text-center">Select Your Vehicle</DialogTitle>
          <DialogDescription className="text-center">
            Please enter your car registration number to view compatible service parts for your vehicle.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 mt-4">
          <Button 
            onClick={handleEnterReg}
            className="w-full bg-[#003A70] hover:bg-[#002855]"
          >
            Enter Registration Number
          </Button>
          <Button 
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="w-full"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}