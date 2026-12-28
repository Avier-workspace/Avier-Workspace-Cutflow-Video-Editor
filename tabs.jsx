import React, { createContext, useContext, useState } from 'react';
const Ctx = createContext();
export function Tabs({ defaultValue, value, onValueChange, className = '', children }) {
  const [inner, setInner] = useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const setVal = (v) => { setInner(v); onValueChange?.(v); };
  return <Ctx.Provider value={{ current, setVal }}><div className={className}>{children}</div></Ctx.Provider>;
}
export function TabsList({ className = '', children }) { return <div className={`flex items-center gap-1 rounded-md p-1 ${className}`}>{children}</div>; }
export function TabsTrigger({ value, className = '', children }) {
  const { current, setVal } = useContext(Ctx);
  const active = current === value;
  return <button data-state={active ? 'active' : 'inactive'} onClick={() => setVal(value)} className={`flex-1 rounded px-2 py-1 font-medium transition ${active ? 'bg-zinc-800 text-teal-400' : 'text-zinc-400 hover:text-zinc-200'} ${className}`}>{children}</button>;
}
export function TabsContent({ value, className = '', children }) {
  const { current } = useContext(Ctx);
  if (current !== value) return null;
  return <div className={className}>{children}</div>;
}
