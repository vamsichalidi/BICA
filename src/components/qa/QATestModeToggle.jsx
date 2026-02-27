import React, { useState, useEffect } from 'react';
import { FlaskConical } from 'lucide-react';

export const TEST_MODE_KEY = 'bica_qa_test_mode';

export function isTestMode() {
  return localStorage.getItem(TEST_MODE_KEY) === 'true';
}

export default function QATestModeToggle() {
  const [enabled, setEnabled] = useState(() => localStorage.getItem(TEST_MODE_KEY) === 'true');

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    localStorage.setItem(TEST_MODE_KEY, String(next));
    window.dispatchEvent(new Event('testModeChanged'));
  };

  return (
    <button
      onClick={toggle}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all border-2 ${
        enabled
          ? 'bg-amber-400 text-amber-900 border-amber-500 shadow-md'
          : 'bg-white text-[#6B6B6B] border-gray-200 hover:border-[#003A70]'
      }`}
    >
      <FlaskConical className="w-4 h-4" />
      {enabled ? '🧪 TEST MODE ON' : 'Enable Test Mode'}
    </button>
  );
}