import React, { useEffect, useRef } from 'react';
import { WebGLRenderer } from '../render/WebGLRenderer';
import { OverlayRenderer } from '../render/OverlayRenderer';
import { ViewportController } from '../editor/ViewportController';
import { ToolManager } from '../editor/ToolManager';
import { store } from '../state/store';
import { RENDERING_PRESETS } from '@shared/types/presets';
import { autosaveManager } from '../io/autosave';

export const Canvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<WebGLRenderer | null>(null);
  const overlayRendererRef = useRef<OverlayRenderer | null>(null);
  const controllerRef = useRef<ViewportController | null>(null);
  const toolManagerRef = useRef<ToolManager | null>(null);

  useEffect(() => {
    if (!canvasRef.current || !overlayRef.current) return;

    const canvas = canvasRef.current;
    const overlay = overlayRef.current;
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    overlay.width = overlay.clientWidth;
    overlay.height = overlay.clientHeight;

    const renderer = new WebGLRenderer(canvas);
    rendererRef.current = renderer;
    overlayRendererRef.current = new OverlayRenderer();

    const toolManager = new ToolManager();
    toolManagerRef.current = toolManager;
    toolManager.setActiveTool('select');

    const controller = new ViewportController(canvas, () => {
      const state = store.getState();
      if (state.world && controllerRef.current) {
        const preset = RENDERING_PRESETS[state.activePreset];
        renderer.render(controllerRef.current.getPan(), controllerRef.current.getZoom(), preset);
        overlayRendererRef.current?.render(overlay.getContext('2d')!, overlay, {
          pois: state.pois,
          roads: state.roads,
          labels: state.labels,
          worldSize: state.world.metadata.worldSize,
          pan: controllerRef.current.getPan(),
          zoom: controllerRef.current.getZoom()
        });
      }
    });
    controllerRef.current = controller;

    const worldSize = store.getState().world?.metadata.worldSize ?? 1024;
    toolManager.setContext(canvas, worldSize);

    autosaveManager.start();

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey)) {
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          store.undo();
        } else if (e.key === 'y' || (e.key === 'z' && e.shiftKey)) {
          e.preventDefault();
          store.redo();
        } else if (e.key === 's') {
          e.preventDefault();
          import('../state/actions').then(({ saveProject }) => saveProject());
        }
      } else if (e.key === 'v' || e.key === 'V') {
        toolManager.setActiveTool('select');
      } else if (e.key === 'b' || e.key === 'B') {
        toolManager.setActiveTool('brush');
      } else if (e.key === 's' && !e.ctrlKey && !e.metaKey) {
        toolManager.setActiveTool('stamp');
      }
      toolManager.handleKeyDown(e);
    };

    window.addEventListener('keydown', handleKeyDown);

    const unsubscribe = store.subscribe((state) => {
      if (state.world) {
        const activeLayer = state.view.layers.biomes
          ? 'biomes'
          : state.view.layers.water
            ? 'water'
            : 'terrain';
        const compositeHeightmap =
          activeLayer === 'terrain' ? store.getCompositeHeightmap() : undefined;
        const preset = RENDERING_PRESETS[state.activePreset];
        renderer.updateTexture(
          state.world,
          activeLayer,
          compositeHeightmap,
          state.world.domainInfluence
        );
        renderer.render(controller.getPan(), controller.getZoom(), preset);
        const ctx = overlay.getContext('2d');
        if (ctx) {
          overlayRendererRef.current?.render(ctx, overlay, {
            pois: state.pois,
            roads: state.roads,
            labels: state.labels,
            worldSize: state.world.metadata.worldSize,
            pan: controller.getPan(),
            zoom: controller.getZoom()
          });
        }
      }

      if (state.world && toolManagerRef.current) {
        toolManagerRef.current.setContext(canvas, state.world.metadata.worldSize);
        if (toolManagerRef.current.getActiveToolType() !== state.toolState.activeTool) {
          toolManagerRef.current.setActiveTool(state.toolState.activeTool);
        }
      }
    });

    const handleMouseDown = (e: MouseEvent) => toolManager.handleMouseDown(e);
    const handleMouseMove = (e: MouseEvent) => toolManager.handleMouseMove(e);
    const handleMouseUp = (e: MouseEvent) => toolManager.handleMouseUp(e);

    const handleResize = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      overlay.width = overlay.clientWidth;
      overlay.height = overlay.clientHeight;
    };
    window.addEventListener('resize', handleResize);
    const handleWheel = (e: WheelEvent) => {
      if (store.getState().toolState.activeTool === 'stamp') {
        e.preventDefault();
        toolManager.handleWheel(e);
      }
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      unsubscribe();
      controller.destroy();
      autosaveManager.stop();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          background: '#1a1a1a',
          cursor: 'crosshair'
        }}
      />
      <canvas
        ref={overlayRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none'
        }}
      />
    </div>
  );
};
