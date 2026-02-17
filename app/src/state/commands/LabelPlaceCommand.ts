import { Command } from './Command';
import { Label } from '@shared/types/labels';
import { store } from '../store';

export class LabelPlaceCommand implements Command {
  private label: Label;

  constructor(label: Label) {
    this.label = label;
  }

  execute(): void {
    store.addLabel(this.label);
    store.markDirty();
  }

  undo(): void {
    store.removeLabel(this.label.id);
    store.markDirty();
  }

  redo(): void {
    this.execute();
  }
}
