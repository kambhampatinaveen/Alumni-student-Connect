import React from 'react';

export function Label({ className = '', children, ...props }) {
  return (
    <label
      className={`text-xs font-medium tracking-wide text-[#B8AFA2] select-none ${className}`}
      {...props}
    >
      {children}
    </label>
  );
}

export default Label;
