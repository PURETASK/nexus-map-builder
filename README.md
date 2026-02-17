# Nexus Map Builder

Desktop map editor for The Realm of Nexus fantasy IP. Procedural world generation with WebGL rendering.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run the app
npm run dev
```

This starts:
- **Vite** dev server on http://localhost:5173
- **Electron** window that loads the app

## Usage

1. **New Project** - Generates a random world (or enter a seed for deterministic generation)
2. **Generate World** - Enter seed in left panel, click "Generate World"
3. **Save** - Choose folder; creates world.json + assets/exports/autosave/thumbs
4. **Open** - Select project folder to load
5. **Export PNG** - Saves current view to exports/ folder
6. **Pan** - Alt+drag or middle-mouse drag
7. **Zoom** - Mouse wheel
8. **Tools** - Select (V), Brush (B), Stamp (S)
9. **Brush** - Raise/Lower/Smooth; [ ] to change size
10. **Undo/Redo** - Ctrl+Z / Ctrl+Y
11. **Import Asset** - File → Import Asset (PNG)
12. **Asset Library** - Select asset, use Stamp tool to place
13. **Layer Toggles** - Right panel: Terrain, Biomes, Rivers, Water

## Build for Production

```bash
npm run build
npm run package
```

Output: `release/Nexus Map Builder Setup 1.0.0.exe` (Windows)

## Project Structure

- `app/src/gen/` - Procedural generation (noise, heightmap, biomes)
- `app/src/sim/` - Rivers, coastline
- `app/src/render/` - WebGL terrain rendering
- `app/src/ui/` - React components
- `electron/` - Main process, IPC
- `shared/types/` - TypeScript types
