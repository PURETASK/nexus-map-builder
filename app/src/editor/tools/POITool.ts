import { Tool } from './Tool';
import { store } from '../../state/store';
import { createPOI } from '../../state/pois';
import { POIPlaceCommand } from '../../state/commands/POIPlaceCommand';

export class POITool extends Tool {
  onMouseDown(e: MouseEvent): void {
    if (!this.context) return;

    const state = store.getState();
    const iconId = state.toolState.selectedPOIIconId;
    if (!iconId) return;

    const worldPos = this.context.getWorldCoordinates(e.clientX, e.clientY);
    const poi = createPOI(iconId, worldPos);

    const command = new POIPlaceCommand(poi);
    store.executeCommand(command);
  }

  onMouseMove(_e: MouseEvent): void {}
  onMouseUp(_e: MouseEvent): void {}
  onKeyDown(_e: KeyboardEvent): void {}
  onKeyUp(_e: KeyboardEvent): void {}
}
