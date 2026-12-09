import React from 'react';
import { ChevronDown } from 'lucide-react';

export function Select({ className = '', children, ...props }) {
  return (
    <div className="relative w-full">
      <select
        className={`flex h-10 w-full appearance-none rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] px-3.5 pr-9 py-2 text-sm text-[#F5EFE6] focus:border-[#C9A46B] focus:outline-none focus:ring-2 focus:ring-[#C9A46B]/20 disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer ${className}`}
        {...props}
      >
        {children}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[#827A6E]">
        <ChevronDown className="w-4 h-4" aria-hidden="true" />
      </div>
    </div>
  );
}

export default Select;
