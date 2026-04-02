# 🏗️ AutoWeb — Hybrid 3D Website Architect

> ⚠️ **Work in Progress** — This project is actively being developed. Features may be incomplete or subject to change.

AutoWeb is a **professional-grade, hybrid 3D website builder** that combines a real-time Three.js 3D scene editor with a 2D DOM overlay system, letting you construct stunning "Apple-style" scroll-driven landing pages without writing code.

![Status](https://img.shields.io/badge/Status-Work%20In%20Progress-yellow)
![Tech](https://img.shields.io/badge/Built%20With-React%20%2B%20Three.js-blue)

---

## ✨ Features

### 3D Engine
- **Scene Editor** — Add cubes, cameras, lights, and import `.glb`/`.gltf` 3D models
- **Transform Controls** — Translate, rotate, and scale objects with gizmo handles
- **Camera PIP** — Real-time picture-in-picture camera preview widget
- **Room Environment** — PBR-quality `RoomEnvironment` with ACES Filmic tone mapping for realistic metallic reflections

### 2D UI Overlay
- **Text Blocks** — Draggable, editable text elements positioned over the 3D scene
- **Image Blocks** — Drop images with URL references
- **Layout Div Boxes** — Full container primitives for building cards, navbars, and wrappers
- **Fluid Positioning** — All coordinates stored as viewport percentages for consistent alignment across screen sizes

### Animation System
- **Unified Keyframe Timeline** — Same keyframe system for ALL elements (3D models, cameras, lights, text, images, div boxes)
- **Visual Easing Curve Editor** — Anime.js-style bezier curve graph in a separate OS-level popup window
- **10 Easing Presets** — Linear, Ease In/Out, Spring Bouncy, Spring Snappy, Power curves, etc.
- **Auto Keyframe** — Enable it and simply drag elements at different timeline positions to record animations
- **Newton-Raphson Interpolation** — Mathematically accurate cubic bezier evaluation during playback

### Export
- **Scroll-Driven HTML** — Export a self-contained HTML file where 3D animations are scrubbed by scroll position
- **CSS @keyframes** — 2D UI elements export as native CSS keyframe animations with per-segment easing
- **Zero Dependencies** — Exported pages use ES module imports from a CDN (Three.js)

---

## 🛠️ How We Built It

### Tech Stack
| Layer | Technology |
|-------|-----------|
| Framework | React (Vite) |
| 3D Engine | Three.js via `@react-three/fiber` + `@react-three/drei` |
| State | Zustand |
| Icons | Lucide React |
| Styling | Vanilla CSS with CSS custom properties |

### Architecture

```
src/
├── store.js              # Zustand store: unified keyframe schema for all elements
├── exporter.js           # HTML code generator (scroll-driven 3D + CSS keyframe 2D)
├── App.jsx               # Main layout: LeftSidebar | Canvas + UIOverlay | RightSidebar
├── components/
│   ├── LeftSidebar.jsx   # Tool toolbar + layer outliner
│   ├── RightSidebar.jsx  # Context-aware property inspector
│   ├── Topbar.jsx        # View modes, transform toggles, export button
│   ├── Timeline.jsx      # Keyframe tracks, scrubber, easing popup launcher
│   ├── UIOverlay.jsx     # 2D DOM elements rendered over the 3D canvas
│   ├── EasingGraph.jsx   # Canvas-based bezier curve renderer + evaluator
│   ├── Scene.jsx         # Three.js scene with TransformControls
│   └── ExportModal.jsx   # Code preview + download dialog
```

### Design Decisions

1. **Hybrid Architecture** — 3D stays in WebGL; 2D stays in the DOM. Text remains selectable, responsive, and styled with CSS.
2. **Scroll-Scrubbing** — Exported pages map `window.scrollY` to the 10-second timeline instead of auto-playing. This creates the "Apple product page" effect.
3. **Percentage Coordinates** — All 2D positions are stored as viewport `%` so they scale correctly in the exported full-screen page.
4. **Separate Window for Easing** — The easing graph opens via `window.open()` as a real OS window, communicating back via `postMessage`. This prevents it from blocking the canvas.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Installation

```bash
git clone https://github.com/Rudrapatel330/AutoWeb.git
cd AutoWeb
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Quick Workflow

1. **Add a 3D model** — Click the cube icon or import a `.glb` file
2. **Add UI elements** — Use the left sidebar to add Text, Images, or Div boxes
3. **Animate** — Enable "Auto Keyframe", scrub the timeline, move objects at different times
4. **Tune easing** — Click a keyframe diamond → click "📈 Easing" → pick a curve in the popup
5. **Export** — Click Export → copy the HTML or download it

---

## 📋 Roadmap

- [x] 3D scene editor with transform controls
- [x] GLTF model import
- [x] Camera PIP widget
- [x] 2D text/image/div overlay system
- [x] Unified keyframe timeline
- [x] Visual easing curve editor
- [x] Scroll-driven export
- [ ] Multi-element selection
- [ ] Undo/Redo system
- [ ] Custom JavaScript logic per element
- [ ] Responsive breakpoints
- [ ] Project save/load (JSON)

---

## 📄 License

This project is currently unlicensed. All rights reserved by the author.

---

**Built with ❤️ by [Rudra Patel](https://github.com/Rudrapatel330)**
