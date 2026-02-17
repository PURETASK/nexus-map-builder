import { Command } from './Command';
import { PlacedObject } from '@shared/types/objects';
import { store } from '../store';

export class ObjectDeleteCommand implements Command {
  private objects: PlacedObject[];

  constructor(objects: PlacedObject[]) {
    this.objects = objects;
  }

  execute(): void {
    this.objects.forEach((obj) => store.removeObject(obj.id));
    store.markDirty();
  }

  undo(): void {
    this.objects.forEach((obj) => store.addObject(obj));
    store.markDirty();
  }

  redo(): void {
    this.execute();
  }
}
