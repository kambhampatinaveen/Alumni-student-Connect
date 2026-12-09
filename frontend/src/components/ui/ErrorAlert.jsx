import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorAlert({ message = 'Unable to load records right now.', onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center p-8 w-full bg-[#C85A5A]/10 border border-[#C85A5A]/30 rounded-2xl text-center"
    >
      <div className="w-11 h-11 rounded-xl bg-[#1A1413] border border-[#C85A5A]/30 flex items-center justify-center mb-3 text-[#EE8D8D]">
        <AlertTriangle className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className="font-serif-editorial text-lg text-[#F5EFE6] mb-1">
        Data Synchronization Notice
      </h3>
      <p className="text-xs text-[#D59A9A] mb-4 max-w-md leading-relaxed">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#C85A5A] hover:bg-[#B24949] text-[#F5EFE6] font-semibold text-xs rounded-xl transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Retry Request</span>
        </button>
      )}
    </div>
  );
}
