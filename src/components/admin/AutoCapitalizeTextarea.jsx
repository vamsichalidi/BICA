import React from 'react';
import { Textarea } from '@/components/ui/textarea';

// Utility function to capitalize first letter of each word
const capitalizeWords = (text) => {
  if (!text) return '';
  return text.replace(/\b\w/g, (char) => char.toUpperCase());
};

// Auto-capitalize Textarea component
export const AutoCapitalizeTextarea = React.forwardRef(({ value, onChange, ...props }, ref) => {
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

  return <Textarea ref={ref} value={value} onChange={handleChange} {...props} />;
});

AutoCapitalizeTextarea.displayName = 'AutoCapitalizeTextarea';

export default AutoCapitalizeTextarea;