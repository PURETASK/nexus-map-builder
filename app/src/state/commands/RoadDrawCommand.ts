import { Command } from './Command';
import { Road } from '@shared/types/roads';
import { store } from '../store';

export class RoadDrawCommand implements Command {
  private road: Road;

  constructor(road: Road) {
    this.road = road;
  }

  execute(): void {
    store.addRoad(this.road);
    store.markDirty();
  }

  undo(): void {
    store.removeRoad(this.road.id);
    store.markDirty();
  }

  redo(): void {
    this.execute();
  }
}
