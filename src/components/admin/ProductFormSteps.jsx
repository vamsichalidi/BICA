import React from 'react';
import { Check } from 'lucide-react';

const steps = [
  { number: 1, title: 'Category' },
  { number: 2, title: 'Details' },
  { number: 3, title: 'Fitment' },
  { number: 4, title: 'Pricing' },
  { number: 5, title: 'Images' },
  { number: 6, title: 'Delivery' },
  { number: 7, title: 'Review' },
];

export default function ProductFormSteps({ currentStep }) {
  return (
    <div className="bg-white rounded-xl p-6 mb-6">
      <div className="flex items-center justify-between">
        {steps.map((step, idx) => (
          <React.Fragment key={step.number}>
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                  currentStep > step.number
                    ? 'bg-green-500 text-white'
                    : currentStep === step.number
                    ? 'bg-[#003A70] text-white'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {currentStep > step.number ? (
                  <Check className="w-5 h-5" />
                ) : (
                  step.number
                )}
              </div>
              <span
                className={`mt-2 text-xs font-medium ${
                  currentStep === step.number
                    ? 'text-[#003A70]'
                    : 'text-[#6B6B6B]'
                }`}
              >
                {step.title}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-2 ${
                  currentStep > step.number ? 'bg-green-500' : 'bg-gray-200'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}