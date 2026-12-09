import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  title = 'No Records Found',
  description = 'There are no items matching your current selection.',
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-10 w-full bg-[#151311] border border-dashed border-[#C9A46B]/22 rounded-2xl text-center">
      <div className="w-11 h-11 rounded-xl bg-[#1D1A17] border border-[#C9A46B]/20 flex items-center justify-center mb-3 text-[#C9A46B]">
        <Inbox className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className="font-serif-editorial text-lg text-[#F5EFE6] mb-1">{title}</h3>
      <p className="text-xs text-[#827A6E] max-w-sm leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
