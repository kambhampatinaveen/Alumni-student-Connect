import React from 'react';

export function statusClass(status = '') {
  const s = String(status).toLowerCase();
  switch (s) {
    case 'active':
    case 'accepted':
    case 'hired':
    case 'completed':
    case 'approved':
    case 'selected':
      return 'bg-[#4E9F76]/15 text-[#7FD1A6] border border-[#4E9F76]/30';
    case 'pending':
    case 'requested':
    case 'in_progress':
    case 'reviewing':
    case 'interview':
    case 'interviewing':
      return 'bg-[#D48C46]/15 text-[#F0B475] border border-[#D48C46]/30';
    case 'shortlisted':
    case 'upcoming':
    case 'posted':
      return 'bg-[#C9A46B]/15 text-[#E2C899] border border-[#C9A46B]/30';
    case 'rejected':
    case 'declined':
    case 'cancelled':
    case 'inactive':
    case 'expired':
      return 'bg-[#C85A5A]/15 text-[#EE8D8D] border border-[#C85A5A]/30';
    default:
      return 'bg-[#24201C] text-[#B8AFA2] border border-[#C9A46B]/18';
  }
}

export function Badge({ className = '', variant = 'default', children, ...props }) {
  const variants = {
    default: 'bg-[#C9A46B]/15 text-[#E2C899] border-[#C9A46B]/30',
    secondary: 'bg-[#24201C] text-[#B8AFA2] border-[#C9A46B]/18',
    success: 'bg-[#4E9F76]/15 text-[#7FD1A6] border-[#4E9F76]/30',
    warning: 'bg-[#D48C46]/15 text-[#F0B475] border-[#D48C46]/30',
    danger: 'bg-[#C85A5A]/15 text-[#EE8D8D] border-[#C85A5A]/30',
  };

  const variantClass = variants[variant] || variants.default;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${variantClass} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}

export default Badge;
