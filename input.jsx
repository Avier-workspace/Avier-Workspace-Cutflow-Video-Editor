import React from 'react';
export function Input({ className = '', ...props }) {
  return <input className={`flex h-9 w-full rounded-md border border-zinc-800 bg-zinc-950 px-2.5 text-xs text-zinc-100 focus:outline-none focus:border-teal-400 ${className}`} {...props} />;
}
