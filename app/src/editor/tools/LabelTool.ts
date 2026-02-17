import { Tool } from './Tool';
import { store } from '../../state/store';
import { createLabel } from '../../state/labels';
import { LabelPlaceCommand } from '../../state/commands/LabelPlaceCommand';

export class LabelTool extends Tool {
  onMouseDown(e: MouseEvent): void {
    if (!this.context) return;

    const worldPos = this.context.getWorldCoordinates(e.clientX, e.clientY);
    const state = store.getState();
    const text = prompt('Enter label text:', 'New Label');
    if (!text) return;

    const label = createLabel(text, worldPos, state.toolState.selectedLabelCategory);
    store.executeCommand(new LabelPlaceCommand(label));
  }

  onMouseMove(_e: MouseEvent): void {}
  onMouseUp(_e: MouseEvent): void {}
  onKeyDown(_e: KeyboardEvent): void {}
  onKeyUp(_e: KeyboardEvent): void {}
}
