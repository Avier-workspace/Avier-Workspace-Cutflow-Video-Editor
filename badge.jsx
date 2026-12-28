import React from 'react';
export function Badge({ variant = 'default', className = '', ...props }) {
  const style = variant === 'outline' ? 'border border-zinc-700 text-zinc-300' : 'bg-teal-400 text-zinc-950';
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${style} ${className}`} {...props} />;
}
