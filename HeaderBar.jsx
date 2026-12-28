import React from 'react';
import { Film, Undo2, Redo2, SlidersHorizontal, Keyboard, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ASPECT_RATIOS } from '@/types/constants';
import { useEditorStore } from '@/store/useEditorStore';

export function HeaderBar({ onOpenMobileInspector, onOpenShortcuts, onOpenExport }) {
  const { projectName, setProjectName, aspectId, setAspectId, past, future, undo, redo } = useEditorStore();
  return (
    <header className="h-12 px-3 bg-zinc-950/95 border-b border-zinc-800 flex items-center justify-between gap-2 sticky top-0 z-30">
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-7 h-7 rounded-lg bg-teal-400 flex items-center justify-center shrink-0">
          <Film className="w-4 h-4 text-zinc-950" />
        </div>
        <span className="font-bold text-sm tracking-tight hidden sm:inline">CutFlow <span className="text-teal-400">Studio</span></span>
        <Input value={projectName} onChange={(e) => setProjectName(e.target.value)} className="h-7 w-32 sm:w-44 text-xs bg-zinc-900 border-zinc-800" />
        <Badge variant="outline" className="hidden xl:inline-flex text-[10px] border-teal-500/30 text-teal-400">Modular</Badge>
      </div>
      <div className="hidden md:flex items-center gap-1">
        <Button variant="ghost" size="icon" className="h-7 w-7" disabled={!past.length} onClick={undo}><Undo2 className="w-3.5 h-3.5" /></Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" disabled={!future.length} onClick={redo}><Redo2 className="w-3.5 h-3.5" /></Button>
        <Separator orientation="vertical" className="h-4 mx-1 bg-zinc-800" />
        {ASPECT_RATIOS.map((ar) => (
          <Button key={ar.id} variant={aspectId === ar.id ? 'secondary' : 'ghost'} size="sm" className={`h-7 px-2 text-[11px] ${aspectId === ar.id ? 'bg-teal-400/20 text-teal-300' : 'text-zinc-400'}`} onClick={() => setAspectId(ar.id)}>
            {ar.label}
          </Button>
        ))}
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <Button variant="outline" size="sm" className="h-7 px-2 text-xs border-zinc-800 lg:hidden" onClick={onOpenMobileInspector}>
          <SlidersHorizontal className="w-3.5 h-3.5 mr-1 text-teal-400" /> Edit
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7 hidden sm:inline-flex" onClick={onOpenShortcuts}><Keyboard className="w-3.5 h-3.5" /></Button>
        <Button size="sm" className="h-7 px-3 text-xs bg-teal-400 text-zinc-950 hover:bg-teal-300 font-semibold" onClick={onOpenExport}>
          <Download className="w-3.5 h-3.5 mr-1" /> Export
        </Button>
      </div>
    </header>
  );
}
