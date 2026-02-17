import { Command } from './Command';
import { PlacedObject } from '@shared/types/objects';
import { store } from '../store';

export class ObjectPlaceCommand implements Command {
  private object: PlacedObject;

  constructor(object: PlacedObject) {
    this.object = object;
  }

  execute(): void {
    store.addObject(this.object);
    store.markDirty();
  }

  undo(): void {
    store.removeObject(this.object.id);
    store.markDirty();
  }

  redo(): void {
    this.execute();
  }
}
