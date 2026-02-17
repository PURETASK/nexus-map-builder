import { Command } from './Command';
import { POI } from '@shared/types/pois';
import { store } from '../store';

export class POIPlaceCommand implements Command {
  private poi: POI;

  constructor(poi: POI) {
    this.poi = poi;
  }

  execute(): void {
    store.addPOI(this.poi);
    store.markDirty();
  }

  undo(): void {
    store.removePOI(this.poi.id);
    store.markDirty();
  }

  redo(): void {
    this.execute();
  }
}
