import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, ChevronLeft, ChevronRight, Repeat, Volume2, VolumeX, Grid3X3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ASPECT_RATIOS } from '@/types/constants';
import { formatTime } from '@/utils/time';
import { useEditorStore } from '@/store/useEditorStore';
import { renderComposition } from '@/engine/canvasRenderer';
import { playSynthTone } from '@/engine/audioEngine';

export function PreviewMonitor({ mediaElsRef, totalDuration }) {
  const store = useEditorStore();
  const { aspectId, currentTime, isPlaying, isLooping, isMuted, masterVolume, proxyMode, showGrid, clips, tracks } = store;
  const aspect = ASPECT_RATIOS.find((a) => a.id === aspectId) || ASPECT_RATIOS[0];
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const lastRef = useRef(0);
  const [draggingTextId, setDraggingTextId] = useState(null);

  useEffect(() => {
    const hist = renderComposition({ canvas: canvasRef.current, time: currentTime, state: store, mediaEls: mediaElsRef.current });
    if (hist) store.setHistogramData(hist);
  }, [currentTime, clips, tracks, aspectId, store.canvasBg, store.lutTint, showGrid, store.selectedClipId, proxyMode]);

  useEffect(() => {
    if (!isPlaying) { if (rafRef.current) cancelAnimationFrame(rafRef.current); return; }
    lastRef.current = performance.now();
    let beat = 0;
    const tick = (now) => {
      const dt = Math.min(0.1, (now - lastRef.current) / 1000);
      lastRef.current = now;
      beat += dt;
      const s = useEditorStore.getState();
      let next = s.currentTime + dt;
      if (next >= totalDuration) {
        if (s.isLooping) next = 0;
        else { s.setIsPlaying(false); s.setCurrentTime(totalDuration); return; }
      }
      s.setCurrentTime(next);
      if (beat >= 0.45) {
        beat = 0;
        const voActive = s.clips.some((c) => c.trackId === 'voice-1' && next >= c.start && next <= c.start + c.duration);
        const mTrack = s.tracks.find((t) => t.id === 'audio-1');
        const mClip = s.clips.find((c) => c.trackId === 'audio-1' && next >= c.start && next <= c.start + c.duration);
        if (mClip && mTrack && !mTrack.muted) {
          const factor = s.autoDucking && voActive ? 0.3 : 1;
          playSynthTone({ freq: (mClip.freq || 196) * [1, 1.2, 1.5, 1.33][Math.floor(next) % 4], volume: (mClip.volume ?? 65) * factor, masterVolume: s.masterVolume, highPassHz: mClip.highPassHz || 0, muted: s.isMuted });
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isPlaying, totalDuration]);

  useEffect(() => {
    if (!draggingTextId) return;
    const onMove = (e) => {
      const c = canvasRef.current; if (!c) return;
      const r = c.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      store.updateClipProp(draggingTextId, 'x', Math.round(Math.max(8, Math.min(92, ((cx - r.left) / r.width) * 100))));
      store.updateClipProp(draggingTextId, 'y', Math.round(Math.max(8, Math.min(92, ((cy - r.top) / r.height) * 100))));
    };
    const onUp = () => setDraggingTextId(null);
    window.addEventListener('mousemove', onMove); window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [draggingTextId]);

  return (
    <main className="order-1 lg:order-2 bg-zinc-950 flex flex-col justify-between min-w-0">
      <div className="flex-1 flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_#18181b,_#09090b)]">
        <div className={`relative w-full max-w-[780px] ${aspect.cls} mx-auto rounded-xl overflow-hidden border border-zinc-800 shadow-2xl bg-black`}>
          <canvas
            ref={canvasRef}
            width={proxyMode ? Math.round(aspect.w / 2) : aspect.w}
            height={proxyMode ? Math.round(aspect.h / 2) : aspect.h}
            onMouseDown={(e) => {
              const r = canvasRef.current.getBoundingClientRect();
              const px = ((e.clientX - r.left) / r.width) * 100;
              const py = ((e.clientY - r.top) / r.height) * 100;
              const hit = [...clips].reverse().find((x) => x.type === 'text' && currentTime >= x.start && currentTime <= x.start + x.duration && Math.abs(x.x - px) < 28 && Math.abs(x.y - py) < 15);
              if (hit) { store.setSelectedClipId(hit.id); setDraggingTextId(hit.id); }
            }}
            className="w-full h-full block object-contain cursor-pointer"
          />
          <div className="pointer-events-none absolute top-2.5 left-2.5 flex items-center gap-1.5">
            <Badge className={`text-[10px] py-0 px-2 border-0 ${isPlaying ? 'bg-teal-400 text-zinc-950' : 'bg-zinc-900/85 text-zinc-200'}`}>
              {isPlaying ? '● PLAYING' : 'PAUSED'}
            </Badge>
            <Badge variant="outline" className="text-[10px] py-0 px-1.5 bg-zinc-950/75 border-zinc-700 text-zinc-300">
              {aspect.label} • {proxyMode ? 'Proxy' : 'Full'}
            </Badge>
          </div>
          <Button variant="outline" size="icon" className={`absolute top-2.5 right-2.5 h-7 w-7 border-zinc-700 ${showGrid ? 'bg-teal-400/20 text-teal-400' : 'bg-zinc-950/70 text-zinc-300'}`} onClick={() => store.setShowGrid(!showGrid)}>
            <Grid3X3 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      <div className="h-12 px-4 border-t border-zinc-800 bg-zinc-900/60 flex items-center justify-between gap-2 shrink-0">
        <div className="font-mono text-xs text-teal-400 min-w-[115px]">{formatTime(currentTime)} <span className="text-zinc-500">/ {formatTime(totalDuration)}</span></div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => store.setCurrentTime(0)}><SkipBack className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => store.setCurrentTime((t) => Math.max(0, t - 0.5))}><ChevronLeft className="w-4 h-4" /></Button>
          <Button size="icon" className="h-9 w-9 rounded-full bg-teal-400 text-zinc-950 hover:bg-teal-300 shadow-lg" onClick={() => { if (currentTime >= totalDuration) store.setCurrentTime(0); store.setIsPlaying((p) => !p); }}>
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => store.setCurrentTime((t) => Math.min(totalDuration, t + 0.5))}><ChevronRight className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => store.setCurrentTime(totalDuration)}><SkipForward className="w-4 h-4" /></Button>
        </div>
        <div className="flex items-center gap-2 min-w-[100px] justify-end">
          <Button variant="ghost" size="icon" className={`h-7 w-7 ${isLooping ? 'text-teal-400' : 'text-zinc-500'}`} onClick={() => store.setIsLooping(!isLooping)}><Repeat className="w-3.5 h-3.5" /></Button>
          <Button variant="ghost" size="icon" className={`h-7 w-7 ${isMuted ? 'text-rose-400' : 'text-zinc-300'}`} onClick={() => store.setIsMuted(!isMuted)}>{isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}</Button>
          <input type="range" min="0" max="100" value={isMuted ? 0 : masterVolume} onChange={(e) => { store.setIsMuted(false); store.setMasterVolume(Number(e.target.value)); }} className="w-16 accent-teal-400 hidden sm:block" />
        </div>
      </div>
    </main>
  );
}
