import { Tool } from './Tool';
import { store } from '../../state/store';
import { createRoad } from '../../state/roads';
import { RoadDrawCommand } from '../../state/commands/RoadDrawCommand';

export class RoadTool extends Tool {
  private drawing = false;
  private points: { x: number; y: number }[] = [];

  onMouseDown(e: MouseEvent): void {
    if (!this.context) return;

    const worldPos = this.context.getWorldCoordinates(e.clientX, e.clientY);

    if (this.drawing && (e.detail === 2 || this.points.length >= 1)) {
      this.points.push(worldPos);
      if (this.points.length >= 2) {
        const state = store.getState();
        const road = createRoad([...this.points], state.toolState.selectedRoadStyle);
        store.executeCommand(new RoadDrawCommand(road));
      }
      this.points = [];
      this.drawing = false;
      return;
    }

    this.points.push(worldPos);
    this.drawing = true;
  }

  onMouseMove(_e: MouseEvent): void {}
  onMouseUp(_e: MouseEvent): void {}

  onKeyDown(e: KeyboardEvent): void {
    if (e.key === 'Escape') {
      this.points = [];
      this.drawing = false;
    }
  }

  onKeyUp(_e: KeyboardEvent): void {}
}
