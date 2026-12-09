import React from 'react';
import { X } from 'lucide-react';

export function Dialog({ open, onOpenChange, children, className = '' }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#070605]/80 backdrop-blur-sm transition-opacity"
        onClick={() => onOpenChange?.(false)}
      />
      <div
        className={`relative z-50 w-full max-w-lg rounded-2xl border border-[#C9A46B]/28 bg-[#151311] p-6 text-[#F5EFE6] shadow-2xl max-h-[90vh] overflow-y-auto ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onOpenChange?.(false)}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#827A6E] hover:bg-[#1E1B18] hover:text-[#F5EFE6] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
          <span className="sr-only">Close</span>
        </button>
        {children}
      </div>
    </div>
  );
}

export function DialogHeader({ className = '', children, ...props }) {
  return (
    <div className={`flex flex-col space-y-1.5 text-left mb-4 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function DialogTitle({ className = '', children, ...props }) {
  return (
    <h3 className={`font-serif-editorial text-2xl leading-none text-[#F5EFE6] ${className}`} {...props}>
      {children}
    </h3>
  );
}

export function DialogDescription({ className = '', children, ...props }) {
  return (
    <p className={`text-xs sm:text-sm text-[#B8AFA2] mt-1 ${className}`} {...props}>
      {children}
    </p>
  );
}

export function DialogContent({ className = '', children, ...props }) {
  return (
    <div className={`py-2 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function DialogFooter({ className = '', children, ...props }) {
  return (
    <div
      className={`flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 mt-6 pt-4 border-t border-[#C9A46B]/14 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Dialog;
