# CutFlow Studio — Architecture & Branching Plan

## Why Modular Architecture?
A single-file React app breaks down once you have a real-time Canvas compositor, multi-track timeline, Web Audio engine, Zustand store, and export pipeline. Splitting the app into isolated modules keeps every file under ~180 lines, makes debugging straightforward, and lets each feature evolve on its own Git branch before merging into `main`.

## Directory Structure
```text
cutflow-studio/
├── .github/workflows/build-apk.yml   # GitHub Actions Capacitor Android APK CI/CD
├── capacitor.config.json             # Android wrapper config (com.cutflow.videoeditor)
├── package.json                      # React 18, Vite, Tailwind, Zustand, Recharts, Lucide, Capacitor
├── vite.config.js                    # @/ alias -> src/
├── ARCHITECTURE.md                   # This plan
└── src/
    ├── main.jsx                      # App entry point
    ├── index.css                     # Tailwind base styles
    ├── App.jsx                       # Thin layout shell (~90 lines)
    ├── types/
    │   └── constants.js              # Aspect ratios, neutral clip defaults, initial tracks/clips
    ├── utils/
    │   ├── time.js                   # Timecode, SRT parse/format, UID
    │   └── math.js                   # Keyframe interpolation, speed ramp curve, hexToRgb
    ├── store/
    │   └── useEditorStore.js         # Zustand global store, undo/redo, autosave/recovery
    ├── engine/
    │   ├── canvasRenderer.js         # Multi-track compositor, chroma key, masks, blur box, RGB sampler
    │   ├── audioEngine.js            # Web Audio playback, high-pass filter, auto-ducking
    │   └── exporter.js               # Watermark-free WebM MediaRecorder, SRT & JSON export
    └── components/
        ├── ui/                       # Button, Badge, Card, Tabs, Dialog, Input, Label, Separator, Slider
        ├── HeaderBar.jsx             # Project name, undo/redo, aspect ratio switcher, export trigger
        ├── PreviewMonitor.jsx        # Responsive aspect-ratio live canvas + transport controls
        ├── MediaLibrary.jsx          # File import, sample footage, captions (SRT/mic), text & audio
        ├── InspectorPanel.jsx        # Manual Color + Recharts RGB Scope, Motion + Speed Curve, Mask/Key, Audio Mix
        ├── Timeline.jsx              # Multi-track ruler, clip drag/trim, split/merge/ripple/keyframe markers
        ├── ExportDialog.jsx          # 480p–4K, FPS, bitrate, watermark-free WebM export modal
        └── ShortcutsDialog.jsx       # Keyboard shortcuts reference
```

## Git Branching Strategy (Pre-Built in This Repo)
Each subsystem is implemented on its own feature branch and merged into `main` with `--no-ff` so the repository history is clean and traceable:

1. `main` — Base Vite + React + Tailwind + Capacitor + GitHub Actions scaffold.
2. `feat/core-store` — Constants, time/math utilities, and Zustand state store with undo/redo and autosave.
3. `feat/render-audio-engine` — Isolated Canvas 2D compositor (`canvasRenderer.js`), Web Audio ducking engine (`audioEngine.js`), and watermark-free exporter (`exporter.js`).
4. `feat/ui-primitives` — Accessible shadcn-style UI primitives (`src/components/ui/*`).
5. `feat/editor-workspace` — Modular `HeaderBar`, `PreviewMonitor`, `MediaLibrary`, `InspectorPanel` (with Recharts), `Timeline`, and modals.
6. `feat/app-integration` — Thin `App.jsx` composition wiring all modules together cleanly.

## Pushing All Branches to GitHub
After unzipping `cutflow-studio-modular-git.zip`:
```bash
cd cutflow-studio
git log --graph --oneline --all
git remote add origin https://github.com/YOUR_USERNAME/cutflow-studio.git
git push -u origin --all
```
GitHub Actions (`.github/workflows/build-apk.yml`) will automatically build the Android APK on every push to `main` and publish a GitHub Release on any `v*` tag.
