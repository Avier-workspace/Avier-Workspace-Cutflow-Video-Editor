import React from 'react';
export function ManualSlider({ label, value, min, max, step = 1, unit = '', onChange }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-zinc-400 truncate">{label}</span>
        <div className="flex items-center gap-1 shrink-0">
          <input
            type="number" min={min} max={max} step={step}
            value={typeof value === 'number' && !Number.isInteger(step) ? Number(value.toFixed(2)) : value}
            onChange={(e) => { const v = parseFloat(e.target.value); if (!Number.isNaN(v)) onChange(Math.max(min, Math.min(max, v))); }}
            className="w-12 h-5 bg-zinc-950 border border-zinc-800 rounded px-1 text-right font-mono text-[10px] text-zinc-100 focus:outline-none focus:border-teal-400"
          />
          {unit && <span className="text-[10px] text-zinc-500 font-mono">{unit}</span>}
        </div>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full h-1.5 rounded-lg appearance-none bg-zinc-800 accent-teal-400 cursor-pointer" />
    </div>
  );
}
