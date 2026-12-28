import React, { useEffect, useRef, useState } from 'react';
import { Upload, Plus, Mic, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { DEMO_SCENES, neutralVideoProps } from '@/types/constants';
import { uid } from '@/utils/time';
import { drawDemoScene } from '@/engine/canvasRenderer';
import { downloadSrt } from '@/engine/exporter';
import { useEditorStore } from '@/store/useEditorStore';

function SceneThumb({ scene }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (c) drawDemoScene(c.getContext('2d'), scene, c.width, c.height, 1.4);
  }, [scene]);
  return <canvas ref={ref} width={160} height={90} className="w-full h-12 object-cover block" />;
}

export function MediaLibrary({ mediaElsRef }) {
  const store = useEditorStore();
  const { clips, currentTime, projectName } = store;
  const [uploaded, setUploaded] = useState([]);
  const fileRef = useRef(null);

  const onUpload = (e) => {
    Array.from(e.target.files || []).forEach((file) => {
      const url = URL.createObjectURL(file);
      const id = uid('m');
      if (file.type.startsWith('video/')) {
        const v = document.createElement('video');
        v.src = url; v.muted = true; v.playsInline = true; v.preload = 'auto';
        v.onloadedmetadata = () => {
          mediaElsRef.current[id] = v;
          setUploaded((u) => [{ id, name: file.name, type: 'video', duration: Math.max(1, v.duration || 8) }, ...u]);
          store.notify(`Imported ${file.name}`);
        };
      } else if (file.type.startsWith('image/')) {
        const img = new Image(); img.src = url;
        img.onload = () => {
          mediaElsRef.current[id] = img;
          setUploaded((u) => [{ id, name: file.name, type: 'image', duration: 5 }, ...u]);
          store.notify(`Imported ${file.name}`);
        };
      }
    });
    e.target.value = '';
  };

  return (
    <aside className="order-2 lg:order-1 border-t lg:border-t-0 lg:border-r border-zinc-800 bg-zinc-950 p-2.5 flex flex-col gap-2 overflow-y-auto max-h-[240px] lg:max-h-none">
      <input ref={fileRef} type="file" accept="video/*,image/*" multiple onChange={onUpload} className="hidden" />
      <Tabs defaultValue="media" className="flex flex-col gap-2">
        <TabsList className="grid grid-cols-4 h-8 bg-zinc-900 border border-zinc-800 p-0.5">
          <TabsTrigger value="media" className="text-[10px]">Media</TabsTrigger>
          <TabsTrigger value="captions" className="text-[10px]">CC</TabsTrigger>
          <TabsTrigger value="text" className="text-[10px]">Text</TabsTrigger>
          <TabsTrigger value="audio" className="text-[10px]">Audio</TabsTrigger>
        </TabsList>

        <TabsContent value="media" className="mt-0 space-y-2">
          <Button variant="outline" size="sm" className="w-full h-8 text-xs border-dashed border-teal-500/50 text-teal-400 bg-teal-500/10" onClick={() => fileRef.current?.click()}>
            <Upload className="w-3.5 h-3.5 mr-1.5" /> Import Media
          </Button>
          {uploaded.length > 0 && (
            <div className="grid grid-cols-2 gap-1.5">
              {uploaded.map((m) => (
                <button key={m.id} onClick={() => {
                  const start = clips.filter((c) => c.trackId === 'video-1').reduce((mx, c) => Math.max(mx, c.start + c.duration), 0);
                  store.commitClips((p) => [...p, { id: uid('clip'), trackId: 'video-1', type: m.type, mediaId: m.id, name: m.name, start: Number(start.toFixed(2)), duration: m.duration, color: '#14b8a6', ...neutralVideoProps() }]);
                }} className="rounded border border-zinc-800 bg-zinc-900 p-1.5 text-left text-[10px] truncate hover:border-teal-400">{m.name}</button>
              ))}
            </div>
          )}
          <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold pt-1">Sample Footage</div>
          <div className="grid grid-cols-2 gap-1.5">
            {DEMO_SCENES.map((item) => (
              <button key={item.id} onClick={() => {
                const start = clips.filter((c) => c.trackId === 'video-1').reduce((mx, c) => Math.max(mx, c.start + c.duration), 0);
                store.commitClips((p) => [...p, { id: uid('demo'), trackId: 'video-1', type: 'demo', scene: item.scene, name: item.name, start: Number(start.toFixed(2)), duration: item.duration, color: item.color, ...neutralVideoProps() }]);
              }} className="rounded-md overflow-hidden border border-zinc-800 bg-zinc-900 hover:border-teal-400 text-left">
                <SceneThumb scene={item.scene} />
                <div className="px-1.5 py-1 text-[10px] truncate text-zinc-200">{item.name}</div>
              </button>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="captions" className="mt-0 space-y-2">
          <Button size="sm" className="w-full h-8 text-xs bg-zinc-900 border border-zinc-700" onClick={() => {
            const cap = { id: uid('cap'), trackId: 'captions-1', type: 'caption', name: 'Caption', text: 'New caption...', start: Number(currentTime.toFixed(2)), duration: 3.0, fontSize: 24, color: '#FFFFFF', bgColor: '#000000', bgOpacity: 0.72, y: 88 };
            store.commitClips((p) => [...p, cap]); store.setSelectedClipId(cap.id);
          }}><Plus className="w-3.5 h-3.5 mr-1" /> Add Caption</Button>
          <Button variant="outline" size="sm" className="w-full h-7 text-[11px]" onClick={() => {
            if (downloadSrt(clips, projectName)) store.notify('Exported .srt');
            else store.notify('No captions found', 'warn');
          }}>Export .SRT</Button>
        </TabsContent>

        <TabsContent value="text" className="mt-0 space-y-2">
          <Button variant="outline" size="sm" className="w-full h-8 text-xs border-dashed border-teal-500/50 text-teal-400" onClick={() => {
            const txt = { id: uid('txt'), trackId: 'titles-1', type: 'text', name: 'Text Layer', text: 'YOUR TEXT', start: Number(currentTime.toFixed(2)), duration: 3.5, fontSize: 52, fontWeight: '800', color: '#FFFFFF', bgColor: '#000000', bgOpacity: 0.35, x: 50, y: 50, opacity: 1, keyframes: [] };
            store.commitClips((p) => [...p, txt]); store.setSelectedClipId(txt.id);
          }}><Plus className="w-3.5 h-3.5 mr-1" /> Add Text Layer</Button>
        </TabsContent>

        <TabsContent value="audio" className="mt-0 space-y-2">
          <Button size="sm" className="w-full h-8 text-xs bg-amber-500/20 text-amber-300" onClick={() => {
            const c = { id: uid('vo'), trackId: 'voice-1', type: 'voice-synth', name: 'Voiceover', start: Number(currentTime.toFixed(2)), duration: 4.0, color: '#F59E0B', volume: 100, highPassHz: 80, noiseGate: 15, voiceClarity: 25 };
            store.commitClips((p) => [...p, c]); store.setSelectedClipId(c.id);
          }}><Mic className="w-3.5 h-3.5 mr-1" /> Add Voiceover</Button>
          <Button size="sm" className="w-full h-8 text-xs bg-indigo-500/20 text-indigo-300" onClick={() => {
            const c = { id: uid('mus'), trackId: 'audio-1', type: 'audio-synth', name: 'Audio Bed', freq: 196, start: Number(currentTime.toFixed(2)), duration: 8.0, color: '#6366F1', volume: 65, highPassHz: 0, noiseGate: 0, voiceClarity: 0 };
            store.commitClips((p) => [...p, c]); store.setSelectedClipId(c.id);
          }}><Music className="w-3.5 h-3.5 mr-1" /> Add Music Bed</Button>
        </TabsContent>
      </Tabs>
    </aside>
  );
}
