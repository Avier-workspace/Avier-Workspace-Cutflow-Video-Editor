import React from 'react';
export function Card({ className = '', ...props }) { return <div className={`rounded-xl border border-zinc-800 bg-zinc-900 ${className}`} {...props} />; }
export function CardHeader({ className = '', ...props }) { return <div className={`p-3 ${className}`} {...props} />; }
export function CardTitle({ className = '', ...props }) { return <h3 className={`text-sm font-semibold ${className}`} {...props} />; }
export function CardContent({ className = '', ...props }) { return <div className={`p-3 pt-0 ${className}`} {...props} />; }
