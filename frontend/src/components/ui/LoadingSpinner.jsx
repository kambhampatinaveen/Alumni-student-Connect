import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({
  message = 'Synchronizing fellowship records...',
  size = 'md',
}) {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-7 h-7',
    lg: 'w-10 h-10',
  };

  return (
    <div className="flex flex-col items-center justify-center p-10 w-full min-h-[190px] bg-[#151311] rounded-2xl border border-[#C9A46B]/16">
      <Loader2
        className={`${sizeClasses[size] || sizeClasses.md} text-[#C9A46B] animate-spin mb-3`}
        aria-hidden="true"
      />
      <span className="text-xs font-medium tracking-wide text-[#B8AFA2]">{message}</span>
    </div>
  );
}
