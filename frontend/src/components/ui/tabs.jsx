import React, { createContext, useContext, useState } from 'react';

const TabsContext = createContext(null);

export function Tabs({ defaultValue, value, onValueChange, className = '', children }) {
  const [currentValue, setCurrentValue] = useState(defaultValue);
  const activeValue = value !== undefined ? value : currentValue;
  const changeValue = onValueChange || setCurrentValue;

  return (
    <TabsContext.Provider value={{ activeValue, changeValue }}>
      <div className={`space-y-4 ${className}`}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ className = '', children }) {
  return (
    <div
      role="tablist"
      className={`inline-flex flex-wrap items-center rounded-xl bg-[#1A1714] p-1 border border-[#C9A46B]/18 gap-1 ${className}`}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({ value, className = '', children, disabled = false }) {
  const context = useContext(TabsContext);
  if (!context) throw new Error('TabsTrigger must be used within Tabs');

  const isActive = context.activeValue === value;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      disabled={disabled}
      onClick={() => context.changeValue(value)}
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50 ${
        isActive
          ? 'bg-[#C9A46B] text-[#0D0C0B]'
          : 'text-[#B8AFA2] hover:text-[#F5EFE6]'
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, className = '', children }) {
  const context = useContext(TabsContext);
  if (!context) throw new Error('TabsContent must be used within Tabs');
  if (context.activeValue !== value) return null;

  return (
    <div role="tabpanel" className={`focus:outline-none ${className}`}>
      {children}
    </div>
  );
}
