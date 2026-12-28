import React, { useMemo, useRef } from 'react';
import { Activity, Diamond, FlipHorizontal, FlipVertical, Gauge, RotateCcw, FileUp, Music } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ManualSlider } from '@/components/ui/ManualSlider';
import { neutralVideoProps } from '@/types/constants';
import { uid } from '@/utils/time';
import { useEditorStore } from '@/store/useEditorStore';

export function InspectorPanel({ onToggleKeyframe }) {
  const store = useEditorStore();
  const { clips, tracks, selectedClipId, currentTime, histogramData, autoDucking, lutName } = store;
  const selectedClip = clips.find((c) => c.id === selectedClipId) || null;
  const lutRef = useRef(null);

  const rampData = useMemo(() => {
    if (!selectedClip) return [];
    const s = selectedClip.rampEnabled ? (selectedClip.rampStart ?? 1) : (selectedClip.speed ?? 1);
    const p = selectedClip.rampEnabled ? (selectedClip.rampPeak ?? 2.2) : (selectedClip.speed ?? 1);
    const e = selectedClip.rampEnabled ? (selectedClip.rampEnd ?? 1) : (selectedClip.speed ?? 1);
    return [{ pt: '0%', speed: s }, { pt: '50%', speed: p }, { pt: '100%', speed: e }];
  }, [selectedClip]);

  const audioMixData = useMemo(() => {
    const voActive = clips.some((c) => c.trackId === 'voice-1' && currentTime >= c.start && currentTime <= c.start + c.duration);
    return tracks.filter((t) => t.type === 'audio' || t.type === 'voice').map((tr) => {
      const ac = clips.find((c) => c.trackId === tr.id && currentTime >= c.start && currentTime <= c.start + c.duration);
      let level = tr.muted ? 0 : ac ? (ac.volume ?? 80) : 8;
      if (tr.type === 'audio' && autoDucking && voActive && ac) level = Math.round(level * 0.3);
      return { name: tr.name, level };
    });
  }, [tracks, clips, currentTime, autoDucking]);

  return (
    <Tabs defaultValue="color" className="flex-1 flex flex-col min-h-0">
      <input ref={lutRef} type="file" accept=".cube,.txt" className="hidden" onChange={(e) => {
        const f = e.target.files?.[0]; if (!f) return;
        store.setLut(f.name, 'rgba(180,160,130,0.12)');
        store.notify(`Loaded LUT: ${f.name}`); e.target.value = '';
      }} />
      <TabsList className="grid grid-cols-4 rounded-none bg-zinc-950 border-b border-zinc-800 h-9 p-0.5 shrink-0">
        <TabsTrigger value="color" className="text-[10px]">Color</TabsTrigger>
        <TabsTrigger value="motion" className="text-[10px]">Motion</TabsTrigger>
        <TabsTrigger value="mask" className="text-[10px]">Mask/Key</TabsTrigger>
        <TabsTrigger value="audio" className="text-[10px]">Audio</TabsTrigger>
      </TabsList>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <TabsContent value="color" className="mt-0 space-y-2.5">
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="py-2 px-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-[10px] font-mono text-zinc-400 flex items-center gap-1"><Activity className="w-3 h-3 text-teal-400" /> LIVE RGB SCOPE</CardTitle>
              <Badge variant="outline" className="text-[9px] border-zinc-700">0–255</Badge>
            </CardHeader>
            <CardContent className="p-2 pt-0">
              <div className="h-24 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={histogramData}>
                    <XAxis dataKey="bin" hide /><YAxis hide />
                    <Area type="monotone" dataKey="r" stroke="#f87171" fill="#f87171" fillOpacity={0.22} isAnimationActive={false} />
                    <Area type="monotone" dataKey="g" stroke="#4ade80" fill="#4ade80" fillOpacity={0.22} isAnimationActive={false} />
                    <Area type="monotone" dataKey="b" stroke="#60a5fa" fill="#60a5fa" fillOpacity={0.22} isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {selectedClip && selectedClip.trackId?.startsWith('video') ? (
            <>
              <ManualSlider label="Exposure" value={selectedClip.brightness ?? 100} min={0} max={200} unit="%" onChange={(v) => store.updateClipProp(selectedClip.id, 'brightness', v)} />
              <ManualSlider label="Contrast" value={selectedClip.contrast ?? 100} min={0} max={200} unit="%" onChange={(v) => store.updateClipProp(selectedClip.id, 'contrast', v)} />
              <ManualSlider label="Saturation" value={selectedClip.saturation ?? 100} min={0} max={250} unit="%" onChange={(v) => store.updateClipProp(selectedClip.id, 'saturation', v)} />
              <ManualSlider label="Temperature" value={selectedClip.temperature ?? 0} min={-100} max={100} onChange={(v) => store.updateClipProp(selectedClip.id, 'temperature', v)} />
              <ManualSlider label="Tint" value={selectedClip.tint ?? 0} min={-100} max={100} onChange={(v) => store.updateClipProp(selectedClip.id, 'tint', v)} />
              <ManualSlider label="Hue Shift" value={selectedClip.hue ?? 0} min={-180} max={180} unit="°" onChange={(v) => store.updateClipProp(selectedClip.id, 'hue', v)} />
              <ManualSlider label="Blur" value={selectedClip.blur ?? 0} min={0} max={20} step={0.5} unit="px" onChange={(v) => store.updateClipProp(selectedClip.id, 'blur', v)} />
              <ManualSlider label="Film Grain" value={selectedClip.grain ?? 0} min={0} max={100} unit="%" onChange={(v) => store.updateClipProp(selectedClip.id, 'grain', v)} />
              <ManualSlider label="Vignette" value={selectedClip.vignette ?? 0} min={0} max={100} unit="%" onChange={(v) => store.updateClipProp(selectedClip.id, 'vignette', v)} />
              <Separator />
              <Button variant="outline" size="sm" className="w-full h-7 text-[11px]" onClick={() => lutRef.current?.click()}>
                <FileUp className="w-3.5 h-3.5 mr-1.5 text-teal-400" /> {lutName || 'Load Custom .cube LUT'}
              </Button>
              <Button variant="ghost" size="sm" className="w-full h-7 text-[11px] text-zinc-400" onClick={() => { store.commitClips((p) => p.map((c) => (c.id === selectedClip.id ? { ...c, ...neutralVideoProps() } : c))); store.setLut(null, null); }}>
                <RotateCcw className="w-3 h-3 mr-1" /> Reset All Manual Values
              </Button>
            </>
          ) : (
            <p className="text-[11px] text-zinc-500">Select a video or image clip for manual color controls.</p>
          )}
        </TabsContent>

        <TabsContent value="motion" className="mt-0 space-y-2.5">
          {selectedClip && !selectedClip.type.startsWith('audio') && selectedClip.type !== 'caption' ? (
            <>
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase font-semibold text-teal-400">Transform & Keyframes</span>
                <Button size="sm" variant="outline" className="h-6 text-[10px] px-2" onClick={onToggleKeyframe}><Diamond className="w-3 h-3 mr-1 text-amber-400" />{selectedClip.keyframes?.length || 0} KF</Button>
              </div>
              {selectedClip.type === 'text' && <Input value={selectedClip.text} onChange={(e) => store.updateClipProp(selectedClip.id, 'text', e.target.value)} className="h-8 text-xs" />}
              <ManualSlider label="Scale" value={Math.round((selectedClip.scale ?? 1) * 100)} min={25} max={300} unit="%" onChange={(v) => store.updateClipProp(selectedClip.id, 'scale', v / 100)} />
              <ManualSlider label="Pos X" value={selectedClip.posX ?? 0} min={-50} max={50} unit="%" onChange={(v) => store.updateClipProp(selectedClip.id, 'posX', v)} />
              <ManualSlider label="Pos Y" value={selectedClip.posY ?? 0} min={-50} max={50} unit="%" onChange={(v) => store.updateClipProp(selectedClip.id, 'posY', v)} />
              <ManualSlider label="Rotation" value={selectedClip.rotation ?? 0} min={-180} max={180} unit="°" onChange={(v) => store.updateClipProp(selectedClip.id, 'rotation', v)} />
              <ManualSlider label="Opacity" value={Math.round((selectedClip.opacity ?? 1) * 100)} min={0} max={100} unit="%" onChange={(v) => store.updateClipProp(selectedClip.id, 'opacity', v / 100)} />
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 h-7 text-[11px]" onClick={() => store.updateClipProp(selectedClip.id, 'flipH', !selectedClip.flipH)}><FlipHorizontal className="w-3.5 h-3.5 mr-1" />Flip H</Button>
                <Button variant="outline" size="sm" className="flex-1 h-7 text-[11px]" onClick={() => store.updateClipProp(selectedClip.id, 'flipV', !selectedClip.flipV)}><FlipVertical className="w-3.5 h-3.5 mr-1" />Flip V</Button>
              </div>
              <Separator />
              <div className="flex justify-between items-center text-[10px]">
                <span className="uppercase font-semibold text-teal-400 flex items-center gap-1"><Gauge className="w-3 h-3" /> Speed Ramp</span>
                <label className="flex items-center gap-1"><input type="checkbox" checked={!!selectedClip.rampEnabled} onChange={(e) => store.updateClipProp(selectedClip.id, 'rampEnabled', e.target.checked)} className="accent-teal-400" /> Ramp</label>
              </div>
              <div className="h-20 w-full rounded bg-zinc-950 border border-zinc-800 p-1">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={rampData}>
                    <XAxis dataKey="pt" tick={{ fontSize: 9, fill: '#71717a' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 4]} hide />
                    <Line type="monotone" dataKey="speed" stroke="#14b8a6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <ManualSlider label="Speed" value={selectedClip.speed ?? 1} min={0.1} max={4} step={0.1} unit="×" onChange={(v) => store.updateClipProp(selectedClip.id, 'speed', v)} />
            </>
          ) : <p className="text-[11px] text-zinc-500">Select a video or title clip.</p>}
        </TabsContent>

        <TabsContent value="mask" className="mt-0 space-y-2.5">
          {selectedClip && selectedClip.trackId?.startsWith('video') ? (
            <>
              <Card className="bg-zinc-950 border-zinc-800 p-2.5 space-y-2">
                <label className="flex justify-between text-xs font-semibold"><span>Chroma Key</span><input type="checkbox" checked={!!selectedClip.chromaEnabled} onChange={(e) => store.updateClipProp(selectedClip.id, 'chromaEnabled', e.target.checked)} className="accent-teal-400" /></label>
                {selectedClip.chromaEnabled && (
                  <>
                    <div className="flex justify-between items-center text-[11px]"><span className="text-zinc-400">Key Color</span><input type="color" value={selectedClip.chromaColor || '#00B140'} onChange={(e) => store.updateClipProp(selectedClip.id, 'chromaColor', e.target.value)} /></div>
                    <ManualSlider label="Tolerance" value={selectedClip.chromaTolerance ?? 42} min={5} max={100} onChange={(v) => store.updateClipProp(selectedClip.id, 'chromaTolerance', v)} />
                    <ManualSlider label="Softness" value={selectedClip.chromaSoftness ?? 18} min={1} max={80} onChange={(v) => store.updateClipProp(selectedClip.id, 'chromaSoftness', v)} />
                  </>
                )}
              </Card>
              <Card className="bg-zinc-950 border-zinc-800 p-2.5 space-y-2">
                <Label>Shape Mask</Label>
                <select value={selectedClip.maskType || 'none'} onChange={(e) => store.updateClipProp(selectedClip.id, 'maskType', e.target.value)} className="w-full h-8 rounded bg-zinc-900 border border-zinc-700 px-2 text-xs">
                  <option value="none">None</option><option value="rect">Rectangle</option><option value="ellipse">Ellipse</option>
                </select>
              </Card>
              <Card className="bg-zinc-950 border-zinc-800 p-2.5 space-y-2">
                <label className="flex justify-between text-xs font-semibold"><span>Blur Region</span><input type="checkbox" checked={!!selectedClip.blurBoxEnabled} onChange={(e) => store.updateClipProp(selectedClip.id, 'blurBoxEnabled', e.target.checked)} className="accent-teal-400" /></label>
                {selectedClip.blurBoxEnabled && <ManualSlider label="Intensity" value={selectedClip.blurBoxIntensity ?? 10} min={2} max={30} unit="px" onChange={(v) => store.updateClipProp(selectedClip.id, 'blurBoxIntensity', v)} />}
              </Card>
            </>
          ) : <p className="text-[11px] text-zinc-500">Select a video clip for chroma key or masking.</p>}
        </TabsContent>

        <TabsContent value="audio" className="mt-0 space-y-2.5">
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="py-2 px-3 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-[10px] font-mono text-zinc-400">LIVE MIX METER</CardTitle>
              <Badge variant="outline" className="text-[9px] text-teal-400">{autoDucking ? 'Ducking ON' : 'Manual'}</Badge>
            </CardHeader>
            <CardContent className="p-2 pt-0">
              <div className="h-24 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={audioMixData}>
                    <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#a1a1aa' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 150]} hide />
                    <Tooltip contentStyle={{ background: '#18181b', border: '1px solid #27272a', fontSize: 10 }} />
                    <Bar dataKey="level" fill="#14b8a6" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          <label className="flex justify-between p-2 rounded bg-zinc-950 border border-zinc-800 text-xs">
            <span>Auto-Ducking</span>
            <input type="checkbox" checked={autoDucking} onChange={(e) => store.setAutoDucking(e.target.checked)} className="accent-teal-400" />
          </label>
          {selectedClip && (
            <>
              <ManualSlider label="Volume" value={selectedClip.volume ?? 100} min={0} max={200} unit="%" onChange={(v) => store.updateClipProp(selectedClip.id, 'volume', v)} />
              <ManualSlider label="High-Pass (Hum/Wind)" value={selectedClip.highPassHz ?? 0} min={0} max={300} unit="Hz" onChange={(v) => store.updateClipProp(selectedClip.id, 'highPassHz', v)} />
              <ManualSlider label="Noise Gate" value={selectedClip.noiseGate ?? 0} min={0} max={100} unit="%" onChange={(v) => store.updateClipProp(selectedClip.id, 'noiseGate', v)} />
              {selectedClip.trackId?.startsWith('video') && (
                <Button variant="outline" size="sm" className="w-full h-7 text-xs" onClick={() => {
                  const aud = { id: uid('ext'), trackId: 'audio-1', type: 'audio-synth', name: `${selectedClip.name} (Audio)`, freq: 220, start: selectedClip.start, duration: selectedClip.duration, color: '#10B981', volume: selectedClip.volume ?? 100, highPassHz: 0, noiseGate: 0 };
                  store.commitClips((p) => [...p, aud]); store.setSelectedClipId(aud.id); store.notify('Extracted audio');
                }}><Music className="w-3.5 h-3.5 mr-1 text-teal-400" /> Extract Audio</Button>
              )}
            </>
          )}
        </TabsContent>
      </div>
    </Tabs>
  );
}
