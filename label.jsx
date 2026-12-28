import React from 'react';
export function Label({ className = '', ...props }) { return <label className={`text-xs font-medium text-zinc-300 ${className}`} {...props} />; }
