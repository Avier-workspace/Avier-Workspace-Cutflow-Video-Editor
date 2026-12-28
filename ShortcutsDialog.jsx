import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

export function ShortcutsDialog({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 max-w-sm">
        <DialogHeader><DialogTitle className="text-sm">Keyboard Shortcuts</DialogTitle></DialogHeader>
        <div className="space-y-2 text-xs">
          {[['Space', 'Play / Pause'], ['S', 'Split clip'], ['K', 'Toggle keyframe'], ['Delete', 'Delete / Ripple delete'], ['Ctrl+Z', 'Undo / Redo'], ['G', 'Grid overlay']].map(([k, v]) => (
            <div key={k} className="flex justify-between py-1 border-b border-zinc-800 last:border-0">
              <Badge variant="outline" className="font-mono text-teal-400 border-zinc-700">{k}</Badge>
              <span className="text-zinc-300">{v}</span>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
