import { Tool } from './Tool';
import { store } from '../../state/store';
import { paintDomainInfluence } from '../../state/domains';

export class InfluenceBrushTool extends Tool {
  private painting = false;

  onMouseDown(e: MouseEvent): void {
    if (!this.context) return;
    this.painting = true;
    this.paint(this.context.getWorldCoordinates(e.clientX, e.clientY));
  }

  onMouseMove(e: MouseEvent): void {
    if (!this.painting || !this.context) return;
    this.paint(this.context.getWorldCoordinates(e.clientX, e.clientY));
  }

  onMouseUp(_e: MouseEvent): void {
    this.painting = false;
  }

  private paint(worldPos: { x: number; y: number }): void {
    const state = store.getState();
    if (!state.world?.domainInfluence) return;

    const domain = state.toolState.selectedDomain;
    if (!domain) return;

    const brushSettings = state.toolState.brushSettings;
    const { width, height } = state.world.heightmap;
    const size = brushSettings.size;
    const strength = brushSettings.strength;

    paintDomainInfluence(
      state.world.domainInfluence,
      domain,
      worldPos.x,
      worldPos.y,
      size,
      width,
      height,
      strength
    );

    store.markDirty();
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
