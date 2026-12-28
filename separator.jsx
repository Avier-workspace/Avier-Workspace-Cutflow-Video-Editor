import React from 'react';
export function Separator({ orientation = 'horizontal', className = '' }) {
  return orientation === 'vertical' ? <div className={`w-px h-full bg-zinc-800 ${className}`} /> : <div className={`h-px w-full bg-zinc-800 ${className}`} />;
}
