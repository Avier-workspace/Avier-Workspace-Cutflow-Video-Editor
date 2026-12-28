import React from 'react';
export function Button({ variant = 'default', size = 'default', className = '', ...props }) {
  const base = 'inline-flex items-center justify-center rounded-md font-medium transition focus:outline-none disabled:opacity-40';
  const vars = {
    default: 'bg-teal-400 text-zinc-950 hover:bg-teal-300',
    outline: 'border border-zinc-700 bg-transparent text-zinc-100 hover:bg-zinc-800',
    secondary: 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700',
    ghost: 'bg-transparent text-zinc-200 hover:bg-zinc-800',
  };
  const sizes = { default: 'h-9 px-3 text-sm', sm: 'h-7 px-2.5 text-xs', icon: 'h-8 w-8' };
  return <button className={`${base} ${vars[variant] || vars.default} ${sizes[size] || sizes.default} ${className}`} {...props} />;
}
