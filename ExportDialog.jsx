import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ManualSlider } from '@/components/ui/ManualSlider';
import { ASPECT_RATIOS } from '@/types/constants';
import { useEditorStore } from '@/store/useEditorStore';
import { exportWebmVideo } from '@/engine/exporter';

export function ExportDialog({ open, onOpenChange, mediaElsRef, totalDuration }) {
  const store = useEditorStore();
  const [res, setRes] = useState('1080p');
  const [fps, setFps] = useState(30);
  const [bitrate, setBitrate] = useState(8);
  const [filename, setFilename] = useState('cutflow-export');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);

  const aspect = ASPECT_RATIOS.find((a) => a.id === store.aspectId) || ASPECT_RATIOS[0];

  const handleExport = () => {
    setBusy(true); setProgress(0); store.setIsPlaying(false);
    exportWebmVideo({
      state: useEditorStore.getState(), aspect, mediaEls: mediaElsRef.current,
      res, fps, bitrateMbps: bitrate, filename, totalDuration,
      onProgress: setProgress,
      onDone: () => { setBusy(false); onOpenChange(false); store.notify('Exported watermark-free .webm!'); },
      onError: (msg) => { setBusy(false); store.notify(msg, 'warn'); },
    });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !busy && onOpenChange(v)}>
      <DialogContent className="bg-zinc-950 border-zinc-800 text-zinc-100 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm">Export Video (No Watermark)</DialogTitle>
          <DialogDescription className="text-xs text-zinc-400">Granular WebM export directly from the canvas compositor.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-xs">
          <div className="space-y-1"><Label>Filename</Label><Input value={filename} onChange={(e) => setFilename(e.target.value)} className="h-8" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Resolution</Label>
              <select value={res} onChange={(e) => setRes(e.target.value)} className="w-full h-8 rounded-md bg-zinc-900 border border-zinc-800 px-2">
                <option value="480p">480p SD</option><option value="720p">720p HD</option><option value="1080p">1080p Full HD</option><option value="4K">4K (2160p)</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Frame Rate</Label>
              <select value={fps} onChange={(e) => setFps(Number(e.target.value))} className="w-full h-8 rounded-md bg-zinc-900 border border-zinc-800 px-2">
                <option value={24}>24 fps</option><option value={30}>30 fps</option><option value={60}>60 fps</option>
              </select>
            </div>
          </div>
          <ManualSlider label="Bitrate" value={bitrate} min={1} max={25} unit="Mbps" onChange={setBitrate} />
          {busy && <div className="h-2 rounded-full bg-zinc-900 overflow-hidden"><div className="h-full bg-teal-400" style={{ width: `${progress}%` }} /></div>}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" disabled={busy} onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button size="sm" disabled={busy} onClick={handleExport}>{busy ? `Exporting ${progress}%` : 'Export .webm'}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
