import React from 'react';

export function Table({ className = '', ...props }) {
  return (
    <div className="relative w-full overflow-x-auto">
      <table className={`w-full caption-bottom text-sm ${className}`} {...props} />
    </div>
  );
}

export function TableHeader({ className = '', ...props }) {
  return <thead className={`bg-[#1B1815] border-b border-[#C9A46B]/16 ${className}`} {...props} />;
}

export function TableBody({ className = '', ...props }) {
  return <tbody className={`divide-y divide-[#C9A46B]/10 ${className}`} {...props} />;
}

export function TableFooter({ className = '', ...props }) {
  return <tfoot className={`border-t border-[#C9A46B]/16 bg-[#1B1815] font-medium ${className}`} {...props} />;
}

export function TableRow({ className = '', ...props }) {
  return (
    <tr
      className={`transition-colors hover:bg-[#1E1B18] data-[state=selected]:bg-[#25211C] ${className}`}
      {...props}
    />
  );
}

export function TableHead({ className = '', ...props }) {
  return (
    <th
      className={`h-11 px-4 text-left align-middle text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B8AFA2] ${className}`}
      {...props}
    />
  );
}

export function TableCell({ className = '', ...props }) {
  return (
    <td
      className={`px-4 py-3.5 align-middle text-xs sm:text-sm text-[#F5EFE6] ${className}`}
      {...props}
    />
  );
}

export function TableCaption({ className = '', ...props }) {
  return <caption className={`mt-4 text-xs text-[#827A6E] ${className}`} {...props} />;
}
