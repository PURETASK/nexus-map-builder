import { Tool } from './Tool';
import { Vector2 } from '@shared/types/world';
import { store } from '../../state/store';
import { BrushStrokeCommand } from '../../state/commands/BrushStrokeCommand';

export class BrushTool extends Tool {
  private painting = false;
  private beforeValues = new Map<number, number>();
  private afterValues = new Map<number, number>();

  onMouseDown(e: MouseEvent): void {
    if (!this.context) return;
    this.painting = true;
    this.beforeValues.clear();
    this.afterValues.clear();
    this.paint(this.context.getWorldCoordinates(e.clientX, e.clientY));
  }

  onMouseMove(e: MouseEvent): void {
    if (!this.painting || !this.context) return;
    this.paint(this.context.getWorldCoordinates(e.clientX, e.clientY));
  }

  onMouseUp(_e: MouseEvent): void {
    if (this.painting && this.beforeValues.size > 0) {
      const state = store.getState();
      const activeLayerId = state.layers?.activeLayerId || 'height_delta';
      const command = new BrushStrokeCommand({
        layerId: activeLayerId,
        mode: state.toolState.brushSettings.mode,
        beforeValues: new Map(this.beforeValues),
        afterValues: new Map(this.afterValues)
      });
      store.executeCommand(command);
    }
    this.painting = false;
    this.beforeValues.clear();
    this.afterValues.clear();
  }

  private paint(worldPos: Vector2): void {
    const state = store.getState();
    if (!state.world || !state.layers) return;

    const brushSettings = state.toolState.brushSettings;
    const activeLayer = state.layers.layers.find(
      (l) => l.id === (state.layers?.activeLayerId || 'height_delta')
    );
    if (!activeLayer || activeLayer.type === 'objects') return;

    const editLayer = activeLayer as {
      data: { width: number; height: number; data: Float32Array } | null;
    };
    if (!editLayer.data) return;

    const { width, height } = editLayer.data;
    const radius = brushSettings.size / 2;
    const cellX = Math.floor(worldPos.x);
    const cellY = Math.floor(worldPos.y);

    for (let y = Math.max(0, cellY - radius); y < Math.min(height, cellY + radius); y++) {
      for (let x = Math.max(0, cellX - radius); x < Math.min(width, cellX + radius); x++) {
        const dist = Math.sqrt((x - cellX) ** 2 + (y - cellY) ** 2);
        if (dist > radius) continue;

        const index = y * width + x;
        const falloff = 1 - Math.pow(dist / radius, brushSettings.hardness * 2);
        const strength = brushSettings.strength * falloff;

        if (!this.beforeValues.has(index)) {
          this.beforeValues.set(index, editLayer.data.data[index]);
        }

        let newVal = editLayer.data.data[index];
        if (brushSettings.mode === 'raise') {
          newVal += strength * 0.01;
        } else if (brushSettings.mode === 'lower') {
          newVal -= strength * 0.01;
        } else if (brushSettings.mode === 'smooth') {
          let avg = 0;
          let count = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx;
              const ny = y + dy;
              if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                avg += editLayer.data.data[ny * width + nx];
                count++;
              }
            }
          }
          avg /= count;
          newVal += (avg - newVal) * strength;
        }

        newVal = Math.max(-0.5, Math.min(0.5, newVal));
        editLayer.data.data[index] = newVal;
        this.afterValues.set(index, newVal);
      }
    }

    store.notifyListeners();
  }

  onKeyDown(e: KeyboardEvent): void {
    const state = store.getState();
    const brushSettings = state.toolState.brushSettings;
    if (e.key === '[') {
      store.updateBrushSettings({ size: Math.max(1, brushSettings.size - 5) });
    } else if (e.key === ']') {
      store.updateBrushSettings({ size: Math.min(100, brushSettings.size + 5) });
    }
  }

  onKeyUp(_e: KeyboardEvent): void {}

  render(ctx: CanvasRenderingContext2D): void {
    const state = store.getState();
    const size = state.toolState.brushSettings.size;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
    ctx.stroke();
  }
}
