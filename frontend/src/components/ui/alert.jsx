import React from 'react';

export function Alert({ className = '', variant = 'default', children, ...props }) {
  const variants = {
    default: 'bg-[#1B1815] border-[#C9A46B]/20 text-[#F5EFE6]',
    destructive: 'bg-[#C85A5A]/12 border-[#C85A5A]/35 text-[#F4B4B4]',
    error: 'bg-[#C85A5A]/12 border-[#C85A5A]/35 text-[#F4B4B4]',
    success: 'bg-[#4E9F76]/12 border-[#4E9F76]/35 text-[#9FE2BF]',
    warning: 'bg-[#D48C46]/12 border-[#D48C46]/35 text-[#F3C291]',
    info: 'bg-[#C9A46B]/12 border-[#C9A46B]/35 text-[#E2C899]',
  };

  const variantClass = variants[variant] || variants.default;

  return (
    <div
      role="alert"
      className={`relative w-full rounded-xl border p-4 text-xs font-medium ${variantClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function AlertTitle({ className = '', children, ...props }) {
  return (
    <h5 className={`mb-1 font-semibold leading-none ${className}`} {...props}>
      {children}
    </h5>
  );
}

export function AlertDescription({ className = '', children, ...props }) {
  return (
    <div className={`text-xs [&_p]:leading-relaxed ${className}`} {...props}>
      {children}
    </div>
  );
}

export default Alert;
