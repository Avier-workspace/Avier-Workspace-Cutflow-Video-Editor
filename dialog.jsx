import React from 'react';
export function Dialog({ open, onOpenChange, children }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={() => onOpenChange?.(false)}>{children}</div>;
}
export function DialogContent({ className = '', children }) {
  return <div className={`w-full rounded-2xl border p-5 shadow-2xl ${className}`} onClick={(e) => e.stopPropagation()}>{children}</div>;
}
export function DialogHeader({ className = '', children }) { return <div className={`space-y-1 mb-3 ${className}`}>{children}</div>; }
export function DialogTitle({ className = '', children }) { return <h2 className={`font-bold ${className}`}>{children}</h2>; }
export function DialogDescription({ className = '', children }) { return <p className={className}>{children}</p>; }
