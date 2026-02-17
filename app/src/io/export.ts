import { PDFDocument } from 'pdf-lib';
import { WorldState } from '@shared/types/world';
import { POI } from '@shared/types/pois';
import { Road } from '@shared/types/roads';
import { Label } from '@shared/types/labels';
import { ExportFormat, ExportOptions } from '@shared/types/export';
import { WebGLRenderer } from '../render/WebGLRenderer';
import { OverlayRenderer } from '../render/OverlayRenderer';
import { RENDERING_PRESETS } from '@shared/types/presets';
import { applyEditLayersToHeight } from '../state/layers';
import { LayerStack } from '@shared/types/layers';

const CHUNK_SIZE = 2048;

declare global {
  interface Window {
    electron: {
      export: {
        png: (dataUrl: string, filepath: string) => Promise<{ success: boolean; error?: string }>;
        saveFile: (options: {
          defaultPath?: string;
          filters?: { name: string; extensions: string[] }[];
        }) => Promise<string | null>;
        writeFile: (filepath: string, content: string | Buffer) => Promise<{ success: boolean; error?: string }>;
        mkdir: (dirpath: string) => Promise<{ success: boolean }>;
      };
      dialog: {
        saveDirectory: () => Promise<string | undefined>;
      };
    };
  }
}

export interface ExportContext {
  world: WorldState;
  layers: LayerStack;
  pois: POI[];
  roads: Road[];
  labels: Label[];
  presetId: keyof typeof RENDERING_PRESETS;
}

function createOffscreenCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function flipImageDataVertical(data: Uint8Array, width: number, height: number): void {
  const rowBytes = width * 4;
  const halfRows = Math.floor(height / 2);
  const temp = new Uint8Array(rowBytes);
  for (let y = 0; y < halfRows; y++) {
    const topOffset = y * rowBytes;
    const bottomOffset = (height - 1 - y) * rowBytes;
    temp.set(data.subarray(topOffset, topOffset + rowBytes));
    data.copyWithin(topOffset, bottomOffset, bottomOffset + rowBytes);
    data.set(temp, bottomOffset);
  }
}

async function renderMapToCanvas(
  ctx: ExportContext,
  targetWidth: number,
  targetHeight: number,
  onProgress?: (pct: number) => void
): Promise<HTMLCanvasElement> {
  const { world, layers, pois, roads, labels, presetId } = ctx;
  const preset = RENDERING_PRESETS[presetId];
  const worldSize = world.metadata.worldSize;
  const compositeHeightmap = applyEditLayersToHeight(world.heightmap.data, layers);

  const useChunked = targetWidth > CHUNK_SIZE || targetHeight > CHUNK_SIZE;
  const chunksX = useChunked ? Math.ceil(targetWidth / CHUNK_SIZE) : 1;
  const chunksY = useChunked ? Math.ceil(targetHeight / CHUNK_SIZE) : 1;
  const totalChunks = chunksX * chunksY;

  const outputCanvas = createOffscreenCanvas(targetWidth, targetHeight);
  const outputCtx = outputCanvas.getContext('2d');
  if (!outputCtx) throw new Error('Failed to get 2D context');

  const glCanvas = createOffscreenCanvas(
    useChunked ? CHUNK_SIZE : targetWidth,
    useChunked ? CHUNK_SIZE : targetHeight
  );
  const renderer = new WebGLRenderer(glCanvas);
  const overlayRenderer = new OverlayRenderer();

  const activeLayer = 'biomes';
  renderer.updateTexture(
    world,
    activeLayer,
    activeLayer === 'terrain' ? compositeHeightmap : undefined,
    world.domainInfluence
  );

  let chunkIndex = 0;
  for (let cy = 0; cy < chunksY; cy++) {
    for (let cx = 0; cx < chunksX; cx++) {
      const chunkW = Math.min(CHUNK_SIZE, targetWidth - cx * CHUNK_SIZE);
      const chunkH = Math.min(CHUNK_SIZE, targetHeight - cy * CHUNK_SIZE);

      glCanvas.width = chunkW;
      glCanvas.height = chunkH;

      let texRegion: { x: number; y: number; width: number; height: number } | undefined;
      if (useChunked) {
        const nX = chunksX;
        const nY = chunksY;
        texRegion = {
          x: cx / nX,
          y: (nY - cy - 1) / nY,
          width: 1 / nX,
          height: 1 / nY
        };
      }

      renderer.render({ x: 0, y: 0 }, 1, preset, texRegion);

      const pixels = renderer.readPixels(chunkW, chunkH);
      const imageData = outputCtx.createImageData(chunkW, chunkH);
      for (let i = 0; i < pixels.length; i += 4) {
        imageData.data[i] = pixels[i];
        imageData.data[i + 1] = pixels[i + 1];
        imageData.data[i + 2] = pixels[i + 2];
        imageData.data[i + 3] = pixels[i + 3];
      }
      flipImageDataVertical(imageData.data, chunkW, chunkH);
      outputCtx.putImageData(imageData, cx * CHUNK_SIZE, cy * CHUNK_SIZE);

      const overlayCanvas = createOffscreenCanvas(chunkW, chunkH);
      const overlayCtx = overlayCanvas.getContext('2d');
      if (overlayCtx) {
        const worldPerChunkX = worldSize / chunksX;
        const worldPerChunkY = worldSize / chunksY;
        const offsetX = cx * worldPerChunkX;
        const offsetY = cy * worldPerChunkY;
        const chunkZoom = Math.min(worldSize / worldPerChunkX, worldSize / worldPerChunkY);
        const ndcX = (offsetX / worldSize) * 2 - 1;
        const ndcY = 1 - (offsetY + worldPerChunkY) / worldSize * 2;
        const chunkPan = {
          x: -1 - ndcX * chunkZoom,
          y: -1 - ndcY * chunkZoom
        };
        overlayRenderer.render(overlayCtx, overlayCanvas, {
          pois,
          roads,
          labels,
          worldSize,
          pan: chunkPan,
          zoom: chunkZoom
        });
        outputCtx.drawImage(overlayCanvas, cx * CHUNK_SIZE, cy * CHUNK_SIZE);
      }

      chunkIndex++;
      onProgress?.(totalChunks > 0 ? (chunkIndex / totalChunks) * 100 : 100);
    }
  }

  return outputCanvas;
}

export async function exportPNG(canvas: HTMLCanvasElement, filepath: string): Promise<boolean> {
  const dataUrl = canvas.toDataURL('image/png');
  const result = await window.electron.export.png(dataUrl, filepath);
  return result.success;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function exportMap(
  ctx: ExportContext,
  options: ExportOptions,
  onProgress?: (pct: number) => void
): Promise<{ success: boolean; path?: string; error?: string }> {
  const { format, resolution, includeOverlay } = options;

  const targetSize = Math.min(Math.max(512, resolution), 8192);
  const effectiveCtx = includeOverlay ? ctx : { ...ctx, pois: [], roads: [], labels: [] };

  onProgress?.(0);
  const canvas = await renderMapToCanvas(
    effectiveCtx,
    targetSize,
    targetSize,
    onProgress
  );
  onProgress?.(100);

  const defaultName = `nexus_map_${Date.now()}`;
  let filepath: string | null = null;

  if (format === 'png') {
    const result = await window.electron.export.saveFile?.({
      defaultPath: `${defaultName}.png`,
      filters: [{ name: 'PNG Image', extensions: ['png'] }]
    });
    filepath = result ?? null;
    if (filepath) {
      const dataUrl = canvas.toDataURL('image/png');
      const ok = await window.electron.export.png(dataUrl, filepath);
      return ok ? { success: true, path: filepath } : { success: false, error: 'Write failed' };
    }
    return { success: false, error: 'Cancelled' };
  }

  if (format === 'pdf') {
    const result = await window.electron.export.saveFile?.({
      defaultPath: `${defaultName}.pdf`,
      filters: [{ name: 'PDF Document', extensions: ['pdf'] }]
    });
    filepath = result ?? null;
    if (filepath) {
      try {
        const pdfDoc = await PDFDocument.create();
        const pngData = canvas.toDataURL('image/png').split(',')[1];
        if (!pngData) throw new Error('Invalid PNG data');
        const pngBytes = base64ToUint8Array(pngData);
        const pngImage = await pdfDoc.embedPng(pngBytes);
        const page = pdfDoc.addPage([targetSize, targetSize]);
        page.drawImage(pngImage, { x: 0, y: 0, width: targetSize, height: targetSize });
        const pdfBytes = await pdfDoc.save();
        const writeResult = await window.electron.export.writeFile?.(filepath, new Uint8Array(pdfBytes));
        return writeResult?.success ? { success: true, path: filepath } : { success: false, error: 'Write failed' };
      } catch (e) {
        return { success: false, error: (e as Error).message };
      }
    }
    return { success: false, error: 'Cancelled' };
  }

  if (format === 'svg') {
    const result = await window.electron.export.saveFile?.({
      defaultPath: `${defaultName}.svg`,
      filters: [{ name: 'SVG Image', extensions: ['svg'] }]
    });
    filepath = result ?? null;
    if (filepath) {
      const pngData = canvas.toDataURL('image/png').replace(/^data:image\/png;base64,/, '');
      const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     width="${targetSize}" height="${targetSize}" viewBox="0 0 ${targetSize} ${targetSize}">
  <image width="${targetSize}" height="${targetSize}" xlink:href="data:image/png;base64,${pngData}"/>
</svg>`;
      const writeResult = await window.electron.export.writeFile?.(filepath, svg);
      return writeResult?.success ? { success: true, path: filepath } : { success: false, error: 'Write failed' };
    }
    return { success: false, error: 'Cancelled' };
  }

  if (format === 'tiles') {
    const baseDir = await window.electron.dialog?.saveDirectory?.();
    if (!baseDir) return { success: false, error: 'Cancelled' };

    const zoomLevels = [0, 1, 2, 3];
    let tileCount = 0;
    const totalTiles = zoomLevels.reduce((s, z) => s + Math.pow(4, z), 0);

    for (const z of zoomLevels) {
      const tilesPerSide = Math.pow(2, z);
      const tileSize = Math.floor(targetSize / tilesPerSide);

      for (let x = 0; x < tilesPerSide; x++) {
        for (let y = 0; y < tilesPerSide; y++) {
          const tileCanvas = createOffscreenCanvas(256, 256);
          const tctx = tileCanvas.getContext('2d')!;
          const sx = (x / tilesPerSide) * targetSize;
          const sy = (y / tilesPerSide) * targetSize;
          tctx.drawImage(canvas, sx, sy, tileSize, tileSize, 0, 0, 256, 256);

          const tileDir = `${baseDir}/${z}/${x}`;
          await window.electron.export.mkdir?.(tileDir);
          const tilePath = `${tileDir}/${y}.png`;
          const dataUrl = tileCanvas.toDataURL('image/png');
          await window.electron.export.png(dataUrl, tilePath);

          tileCount++;
          onProgress?.((tileCount / totalTiles) * 100);
        }
      }
    }
    return { success: true, path: baseDir };
  }

  return { success: false, error: 'Unknown format' };
}
