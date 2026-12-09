import React from 'react';

export function Input({ className = '', type = 'text', ...props }) {
  return (
    <input
      type={type}
      className={`flex h-10 w-full rounded-xl border border-[#C9A46B]/22 bg-[#1B1815] px-3.5 py-2 text-sm text-[#F5EFE6] placeholder:text-[#827A6E] focus:border-[#C9A46B] focus:outline-none focus:ring-2 focus:ring-[#C9A46B]/20 disabled:cursor-not-allowed disabled:opacity-50 transition-colors ${className}`}
      {...props}
    />
  );
}

export default Input;
