import React, { useEffect, useMemo, useState } from 'react';
import { Scissors, Merge, Diamond, Trash2, Plus, ZoomIn, ZoomOut, Eye, EyeOff, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEditorStore } from '@/store/useEditorStore';

export function Timeline({ totalDuration, onSplit, onMerge, onToggleKeyframe, onDelete }) {
  const store = useEditorStore();
  const { tracks, clips, selectedClipId, currentTime, zoom, rippleMode } = store;
  const [dragState, setDragState] = useState(null);

  useEffect(() => {
    if (!dragState) return;
    const onMove = (e) => {
      const dt = (e.clientX - dragState.startX) / zoom;
      store.commitClips((prev) => prev.map((c) => {
        if (c.id !== dragState.clipId) return c;
        if (dragState.mode === 'move') return { ...c, start: Number(Math.max(0, dragState.origStart + dt).toFixed(2)) };
        if (dragState.mode === 'trim-left') {
          const d = Math.max(-dragState.origStart, Math.min(dragState.origDuration - 0.35, dt));
          return { ...c, start: Number((dragState.origStart + d).toFixed(2)), duration: Number((dragState.origDuration - d).toFixed(2)) };
        }
        return { ...c, duration: Number(Math.max(0.35, dragState.origDuration + dt).toFixed(2)) };
      }), false);
    };
    const onUp = () => setDragState(null);
    window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [dragState, zoom]);

  const timelineWidth = Math.max(900, Math.ceil((totalDuration + 4) * zoom));
  const rulerTicks = useMemo(() => {
    const step = zoom >= 90 ? 0.5 : zoom >= 45 ? 1 : 2;
    const arr = []; for (let t = 0; t <= totalDuration; t += step) arr.push(Number(t.toFixed(1)));
    return arr;
  }, [totalDuration, zoom]);

  return (
    <section className="border-t border-zinc-800 bg-zinc-950 flex flex-col shrink-0">
      <div className="h-9 px-3 border-b border-zinc-800 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-1 shrink-0">
          <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px]" onClick={onSplit}><Scissors className="w-3.5 h-3.5 mr-1 text-teal-400" />Split</Button>
          <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px]" disabled={!selectedClipId} onClick={onMerge}><Merge className="w-3.5 h-3.5 mr-1 text-sky-400" />Merge</Button>
          <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px]" disabled={!selectedClipId} onClick={onToggleKeyframe}><Diamond className="w-3.5 h-3.5 mr-1 text-amber-400" />KF</Button>
          <Button variant="ghost" size="sm" className="h-7 px-2 text-[11px] text-rose-400" disabled={!selectedClipId} onClick={onDelete}><Trash2 className="w-3.5 h-3.5 mr-1" />Del</Button>
          <Button variant="outline" size="sm" className={`h-6 px-2 text-[10px] ${rippleMode ? 'border-teal-400 text-teal-400' : 'border-zinc-800 text-zinc-400'}`} onClick={() => store.setRippleMode(!rippleMode)}>Ripple</Button>
          <Button variant="outline" size="sm" className="h-6 px-2 text-[10px] border-zinc-800" onClick={() => store.addTrack('video')}><Plus className="w-3 h-3 mr-0.5" />Track</Button>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => store.setZoom(Math.max(24, zoom - 10))}><ZoomOut className="w-3.5 h-3.5" /></Button>
          <input type="range" min="24" max="140" value={zoom} onChange={(e) => store.setZoom(Number(e.target.value))} className="w-20 accent-teal-400" />
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => store.setZoom(Math.min(140, zoom + 10))}><ZoomIn className="w-3.5 h-3.5" /></Button>
        </div>
      </div>

      <div className="flex h-[204px] overflow-hidden">
        <div className="w-28 bg-zinc-950 border-r border-zinc-800 flex flex-col shrink-0">
          <div className="h-6 border-b border-zinc-800 px-2 flex items-center text-[9px] font-mono text-zinc-500">TRACKS</div>
          {tracks.map((tr) => (
            <div key={tr.id} className="h-[29px] border-b border-zinc-900 px-2 flex items-center justify-between gap-1">
              <span className="text-[10px] text-zinc-300 truncate">{tr.name}</span>
              <div className="flex items-center gap-1">
                <button onClick={() => store.toggleTrackFlag(tr.id, 'solo')} className={`text-[9px] font-bold px-1 rounded ${tr.solo ? 'bg-amber-400 text-zinc-950' : 'text-zinc-500'}`}>S</button>
                {tr.type === 'audio' || tr.type === 'voice' ? (
                  <button onClick={() => store.toggleTrackFlag(tr.id, 'muted')} className={tr.muted ? 'text-rose-400' : 'text-zinc-500'}>{tr.muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}</button>
                ) : (
                  <button onClick={() => store.toggleTrackFlag(tr.id, 'hidden')} className={tr.hidden ? 'text-rose-400' : 'text-zinc-500'}>{tr.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}</button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex-1 overflow-auto relative bg-zinc-950/60">
          <div style={{ width: timelineWidth }} className="min-h-full relative">
            <div onMouseDown={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              store.setCurrentTime(Number(Math.max(0, Math.min(totalDuration, (e.clientX - r.left) / zoom)).toFixed(2)));
            }} className="h-6 border-b border-zinc-800 bg-zinc-900/50 relative cursor-ew-resize">
              {rulerTicks.map((t) => <div key={t} className="absolute top-0 bottom-0 border-l border-zinc-800 text-[9px] font-mono text-zinc-500 pl-1 flex items-center" style={{ left: t * zoom }}>{t % 1 === 0 ? `${t}s` : ''}</div>)}
            </div>
            {tracks.map((tr) => (
              <div key={tr.id} onClick={() => store.setSelectedClipId(null)} className="h-[29px] border-b border-zinc-900 relative">
                {clips.filter((c) => c.trackId === tr.id).map((clip) => (
                  <div
                    key={clip.id}
                    onMouseDown={(e) => { e.stopPropagation(); store.setSelectedClipId(clip.id); setDragState({ clipId: clip.id, mode: 'move', startX: e.clientX, origStart: clip.start, origDuration: clip.duration }); }}
                    className={`absolute top-[2px] bottom-[2px] rounded px-2 flex items-center text-[9px] font-semibold text-white truncate cursor-grab ${clip.id === selectedClipId ? 'ring-2 ring-teal-400 z-10' : 'ring-1 ring-white/15'}`}
                    style={{ left: clip.start * zoom, width: Math.max(28, clip.duration * zoom), backgroundColor: clip.type === 'text' ? '#0d9488' : clip.type === 'caption' ? '#3f3f46' : clip.type === 'voice-synth' ? '#b45309' : clip.type === 'audio-synth' ? '#312e81' : (clip.color || '#0284c7') }}
                  >
                    <div onMouseDown={(e) => { e.stopPropagation(); setDragState({ clipId: clip.id, mode: 'trim-left', startX: e.clientX, origStart: clip.start, origDuration: clip.duration }); }} className="absolute left-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-teal-300" />
                    <span className="truncate">{clip.type === 'caption' ? `CC ${clip.text}` : clip.name}</span>
                    <div onMouseDown={(e) => { e.stopPropagation(); setDragState({ clipId: clip.id, mode: 'trim-right', startX: e.clientX, origStart: clip.start, origDuration: clip.duration }); }} className="absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-teal-300" />
                  </div>
                ))}
              </div>
            ))}
            <div className="absolute top-0 bottom-0 w-[2px] bg-teal-400 pointer-events-none z-20" style={{ left: currentTime * zoom }}>
              <div className="w-2.5 h-2.5 bg-teal-400 rotate-45 -translate-x-[4px] -translate-y-0.5" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
