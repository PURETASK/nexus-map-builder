import { Command } from './Command';
import { Vector2 } from '@shared/types/world';
import { store } from '../store';

interface Transform {
  objectId: string;
  position?: Vector2;
  rotation?: number;
  scale?: number;
}

export class ObjectTransformCommand implements Command {
  private objectId: string;
  private oldTransform: Transform;
  private newTransform: Transform;

  constructor(objectId: string, oldTransform: Transform, newTransform: Transform) {
    this.objectId = objectId;
    this.oldTransform = oldTransform;
    this.newTransform = newTransform;
  }

  execute(): void {
    this.applyTransform(this.newTransform);
  }

  undo(): void {
    this.applyTransform(this.oldTransform);
  }

  redo(): void {
    this.execute();
  }

  private applyTransform(transform: Transform): void {
    const obj = store.getObject(this.objectId);
    if (!obj) return;

    if (transform.position) obj.position = { ...transform.position };
    if (transform.rotation !== undefined) obj.rotation = transform.rotation;
    if (transform.scale !== undefined) obj.scale = transform.scale;

    store.updateObject(obj);
    store.markDirty();
  }
}
