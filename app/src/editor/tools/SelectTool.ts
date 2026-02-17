import { Tool } from './Tool';
import { Vector2 } from '@shared/types/world';
import { store } from '../../state/store';
import { ObjectTransformCommand } from '../../state/commands/ObjectTransformCommand';

export class SelectTool extends Tool {
  private dragging = false;
  private dragStart: Vector2 | null = null;
  private draggedObjects: string[] = [];
  private originalTransforms = new Map<string, { position: Vector2; rotation: number; scale: number }>();

  onMouseDown(e: MouseEvent): void {
    if (!this.context) return;

    const worldPos = this.context.getWorldCoordinates(e.clientX, e.clientY);
    const clickedObject = store.getObjectAtPosition(worldPos);

    if (clickedObject) {
      if (!e.shiftKey) store.clearSelection();
      store.selectObject(clickedObject.id, true);
      this.dragging = true;
      this.dragStart = worldPos;

      const selection = store.getState().selection;
      this.draggedObjects = selection.objectIds;

      this.originalTransforms.clear();
      this.draggedObjects.forEach((id) => {
        const obj = store.getObject(id);
        if (obj) {
          this.originalTransforms.set(id, {
            position: { ...obj.position },
            rotation: obj.rotation,
            scale: obj.scale
          });
        }
      });
    } else {
      store.clearSelection();
    }
  }

  onMouseMove(e: MouseEvent): void {
    if (!this.dragging || !this.dragStart || !this.context) return;

    const worldPos = this.context.getWorldCoordinates(e.clientX, e.clientY);
    const dx = worldPos.x - this.dragStart.x;
    const dy = worldPos.y - this.dragStart.y;

    this.draggedObjects.forEach((id) => {
      const obj = store.getObject(id);
      const original = this.originalTransforms.get(id);
      if (obj && original) {
        obj.position.x = original.position.x + dx;
        obj.position.y = original.position.y + dy;
        store.updateObject(obj);
      }
    });

    this.dragStart = worldPos;
  }

  onMouseUp(_e: MouseEvent): void {
    if (this.dragging && this.dragStart) {
      this.draggedObjects.forEach((id) => {
        const obj = store.getObject(id);
        const original = this.originalTransforms.get(id);
        if (obj && original) {
          const command = new ObjectTransformCommand(id, original, {
            objectId: id,
            position: { ...obj.position }
          });
          store.executeCommand(command);
        }
      });
    }

    this.dragging = false;
    this.dragStart = null;
    this.originalTransforms.clear();
  }

  onKeyDown(e: KeyboardEvent): void {
    if (e.key === 'Delete') {
      const selection = store.getState().selection;
      if (selection.objectIds.length > 0) store.deleteSelectedObjects();
    }
  }

  onKeyUp(_e: KeyboardEvent): void {}
}
