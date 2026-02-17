import { Tool } from './Tool';
import { store } from '../../state/store';
import { createObject } from '../../state/objects';
import { ObjectPlaceCommand } from '../../state/commands/ObjectPlaceCommand';

export class StampTool extends Tool {
  private previewRotation = 0;
  private previewScale = 1;

  onMouseDown(e: MouseEvent): void {
    if (!this.context) return;

    const state = store.getState();
    const assetId = state.toolState.selectedAssetId;
    if (!assetId) return;

    const worldPos = this.context.getWorldCoordinates(e.clientX, e.clientY);
    const obj = createObject(assetId, worldPos);
    obj.rotation = this.previewRotation;
    obj.scale = this.previewScale;

    const command = new ObjectPlaceCommand(obj);
    store.executeCommand(command);
  }

  onMouseMove(_e: MouseEvent): void {}

  onMouseUp(_e: MouseEvent): void {}

  onKeyDown(e: KeyboardEvent): void {
    if (e.key === 'r' || e.key === 'R') {
      this.previewRotation = (this.previewRotation + 15) % 360;
    }
  }

  onKeyUp(_e: KeyboardEvent): void {}

  onWheel(e: WheelEvent): void {
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    this.previewScale = Math.max(0.1, Math.min(5, this.previewScale * delta));
  }

  render(ctx: CanvasRenderingContext2D): void {
    const state = store.getState();
    const assetId = state.toolState.selectedAssetId;
    if (!assetId) return;

    ctx.globalAlpha = 0.6;
    ctx.fillStyle = '#fff';
    ctx.fillRect(-20 * this.previewScale, -20 * this.previewScale, 40 * this.previewScale, 40 * this.previewScale);
    ctx.globalAlpha = 1;
  }
}
