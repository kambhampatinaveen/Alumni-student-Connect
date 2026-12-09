import React from 'react';

export function Button({
  className = '',
  variant = 'default',
  size = 'default',
  type = 'button',
  disabled = false,
  children,
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A46B] disabled:opacity-50 disabled:pointer-events-none cursor-pointer';

  const variants = {
    default: 'bg-[#C9A46B] text-[#0D0C0B] hover:bg-[#D8B782] border border-[#E2C899]/40 font-semibold',
    secondary: 'bg-[#1D1A17] text-[#F5EFE6] hover:bg-[#26221E] border border-[#C9A46B]/20',
    outline: 'border border-[#C9A46B]/28 bg-transparent text-[#F5EFE6] hover:bg-[#1D1A17]',
    ghost: 'bg-transparent text-[#B8AFA2] hover:bg-[#1D1A17] hover:text-[#F5EFE6] border border-transparent',
    danger: 'bg-[#C85A5A] text-[#F5EFE6] hover:bg-[#B24949] border border-[#C85A5A]',
    success: 'bg-[#3C7F5D] text-[#F5EFE6] hover:bg-[#316B4E] border border-[#4E9F76]/40',
  };

  const sizes = {
    default: 'h-10 px-4 py-2 text-sm',
    sm: 'h-8 rounded-lg px-3 text-xs',
    lg: 'h-11 rounded-xl px-6 text-sm',
    icon: 'h-9 w-9 p-2',
  };

  const variantClass = variants[variant] || variants.default;
  const sizeClass = sizes[size] || sizes.default;

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${baseStyles} ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
