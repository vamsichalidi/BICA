import React from 'react';
import { Input } from '@/components/ui/input';

// Utility function to capitalize first letter of each word
const capitalizeWords = (text) => {
  if (!text) return '';
  return text.replace(/\b\w/g, (char) => char.toUpperCase());
};

// Auto-capitalize Input component
export const AutoCapitalizeInput = React.forwardRef(({ value, onChange, ...props }, ref) => {
  const handleChange = (e) => {
    const originalValue = e.target.value;
    const capitalizedValue = capitalizeWords(originalValue);
    
    // Create a new event with capitalized value
    const newEvent = {
      ...e,
      target: {
        ...e.target,
        value: capitalizedValue
      }
    };
    
    onChange(newEvent);
  };

  return <Input ref={ref} value={value} onChange={handleChange} {...props} />;
});

AutoCapitalizeInput.displayName = 'AutoCapitalizeInput';

export default AutoCapitalizeInput;