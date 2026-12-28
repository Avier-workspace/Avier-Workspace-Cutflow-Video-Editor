import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AUTOSAVE_KEY } from '@/types/constants';
import { uid } from '@/utils/time';
import { useEditorStore } from '@/store/useEditorStore';
import { HeaderBar } from '@/components/HeaderBar';
import { MediaLibrary } from '@/components/MediaLibrary';
import { PreviewMonitor } from '@/components/PreviewMonitor';
import { InspectorPanel } from '@/components/InspectorPanel';
import { Timeline } from '@/components/Timeline';
import { ExportDialog } from '@/components/ExportDialog';
import { ShortcutsDialog } from '@/components/ShortcutsDialog';

export default function App() {
  const store = useEditorStore();
  const { clips, selectedClipId, currentTime, rippleMode, toast } = store;
  const mediaElsRef = useRef({});
  const [showExport, setShowExport] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [mobileInspector, setMobileInspector] = useState(false);

  const selectedClip = useMemo(() => clips.find((c) => c.id === selectedClipId) || null, [clips, selectedClipId]);
  const totalDuration = useMemo(() => Math.max(10, Math.ceil((clips.reduce((m, c) => Math.max(m, c.start + c.duration), 0) + 1) * 10) / 10), [clips]);

  // Autosave
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const s = useEditorStore.getState();
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ projectName: s.projectName, aspectId: s.aspectId, tracks: s.tracks, clips: s.clips, savedAt: Date.now() }));
      } catch {}
    }, 3000);
    return () => clearTimeout(t);
  }, [clips, store.projectName, store.aspectId, store.tracks]);

  const handleSplit = useCallback(() => {
    const target = selectedClip && currentTime > selectedClip.start + 0.15 && currentTime < selectedClip.start + selectedClip.duration - 0.15
      ? selectedClip
      : clips.find((c) => c.trackId === 'video-1' && currentTime > c.start + 0.15 && currentTime < c.start + c.duration - 0.15);
    if (!target) { store.notify('Move playhead inside a clip to split', 'warn'); return; }
    const off = currentTime - target.start;
    const right = { ...target, id: uid('clip'), start: Number(currentTime.toFixed(2)), duration: Number((target.duration - off).toFixed(2)), keyframes: [] };
    store.commitClips((p) => p.flatMap((c) => (c.id === target.id ? [{ ...c, duration: Number(off.toFixed(2)) }, right] : [c])));
    store.setSelectedClipId(right.id);
    store.notify('Split clip');
  }, [selectedClip, currentTime, clips]);

  const handleDelete = useCallback(() => {
    if (!selectedClip) return;
    store.commitClips((prev) => {
      const rest = prev.filter((c) => c.id !== selectedClip.id);
      if (!rippleMode) return rest;
      const cutEnd = selectedClip.start + selectedClip.duration;
      return rest.map((c) => (c.trackId === selectedClip.trackId && c.start >= cutEnd - 0.05 ? { ...c, start: Number(Math.max(0, c.start - selectedClip.duration).toFixed(2)) } : c));
    });
    store.setSelectedClipId(null);
    store.notify(rippleMode ? 'Ripple deleted' : 'Deleted clip');
  }, [selectedClip, rippleMode]);

  const handleMerge = useCallback(() => {
    if (!selectedClip) return;
    const next = clips.filter((c) => c.trackId === selectedClip.trackId && c.id !== selectedClip.id && c.start >= selectedClip.start + selectedClip.duration - 0.15).sort((a, b) => a.start - b.start)[0];
    if (!next) { store.notify('No adjacent clip to merge', 'warn'); return; }
    store.commitClips((p) => p.filter((c) => c.id !== next.id).map((c) => (c.id === selectedClip.id ? { ...c, duration: Number((next.start + next.duration - selectedClip.start).toFixed(2)) } : c)));
    store.notify('Merged clips');
  }, [selectedClip, clips]);

  const handleToggleKeyframe = useCallback(() => {
    if (!selectedClip || selectedClip.type.startsWith('audio') || selectedClip.type === 'caption') return;
    const rel = Number(Math.max(0, Math.min(selectedClip.duration, currentTime - selectedClip.start)).toFixed(2));
    const list = selectedClip.keyframes || [];
    const hit = list.find((k) => Math.abs(k.time - rel) < 0.15);
    const nextKfs = hit ? list.filter((k) => k !== hit) : [...list, { time: rel, scale: selectedClip.scale ?? 1, posX: selectedClip.posX ?? 0, posY: selectedClip.posY ?? 0, rotation: selectedClip.rotation ?? 0, opacity: selectedClip.opacity ?? 1 }].sort((a, b) => a.time - b.time);
    store.commitClips((p) => p.map((c) => (c.id === selectedClip.id ? { ...c, keyframes: nextKfs } : c)));
    store.notify(hit ? 'Removed keyframe' : `Keyframe added at ${rel}s`);
  }, [selectedClip, currentTime]);

  useEffect(() => {
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.code === 'Space') { e.preventDefault(); store.setIsPlaying((p) => !p); }
      else if (e.key.toLowerCase() === 's' && !e.ctrlKey && !e.metaKey) handleSplit();
      else if (e.key.toLowerCase() === 'k') handleToggleKeyframe();
      else if (e.key === 'Delete' || e.key === 'Backspace') handleDelete();
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) store.redo(); else store.undo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleSplit, handleToggleKeyframe, handleDelete]);

  return (
    <div className="min-h-screen w-full flex flex-col bg-zinc-950 text-zinc-100 font-sans select-none">
      <HeaderBar onOpenMobileInspector={() => setMobileInspector(true)} onOpenShortcuts={() => setShowShortcuts(true)} onOpenExport={() => setShowExport(true)} />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)_300px] min-h-0">
        <MediaLibrary mediaElsRef={mediaElsRef} />
        <PreviewMonitor mediaElsRef={mediaElsRef} totalDuration={totalDuration} />
        <aside className="order-3 hidden lg:flex flex-col border-l border-zinc-800 bg-zinc-950 min-h-0 overflow-hidden">
          <div className="px-3 py-2 border-b border-zinc-800 flex items-center justify-between shrink-0">
            <span className="text-xs font-semibold truncate">{selectedClip ? selectedClip.name : 'Project & Scopes'}</span>
            {selectedClip && <button onClick={() => store.setSelectedClipId(null)} className="text-zinc-500 hover:text-white"><X className="w-3.5 h-3.5" /></button>}
          </div>
          <InspectorPanel onToggleKeyframe={handleToggleKeyframe} />
        </aside>
      </div>
      <Timeline totalDuration={totalDuration} onSplit={handleSplit} onMerge={handleMerge} onToggleKeyframe={handleToggleKeyframe} onDelete={handleDelete} />
      <ExportDialog open={showExport} onOpenChange={setShowExport} mediaElsRef={mediaElsRef} totalDuration={totalDuration} />
      <ShortcutsDialog open={showShortcuts} onOpenChange={setShowShortcuts} />
      <Dialog open={mobileInspector} onOpenChange={setMobileInspector}>
        <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 max-w-sm h-[80vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-4 py-3 border-b border-zinc-800"><DialogTitle className="text-sm">{selectedClip ? selectedClip.name : 'Inspector'}</DialogTitle></DialogHeader>
          <InspectorPanel onToggleKeyframe={handleToggleKeyframe} />
        </DialogContent>
      </Dialog>
      {toast && <div className="fixed bottom-5 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-xs font-medium shadow-xl border bg-zinc-900 border-teal-400/50 text-teal-300 z-50">{toast.msg}</div>}
    </div>
  );
}
