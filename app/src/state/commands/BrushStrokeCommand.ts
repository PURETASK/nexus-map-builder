import { Command } from './Command';
import { store } from '../store';

interface BrushStrokeData {
  layerId: string;
  mode: string;
  beforeValues: Map<number, number>;
  afterValues: Map<number, number>;
}

export class BrushStrokeCommand implements Command {
  private stroke: BrushStrokeData;

  constructor(stroke: BrushStrokeData) {
    this.stroke = stroke;
  }

  execute(): void {
    this.applyValues(this.stroke.afterValues);
  }

  undo(): void {
    this.applyValues(this.stroke.beforeValues);
  }

  redo(): void {
    this.execute();
  }

  private applyValues(values: Map<number, number>): void {
    const state = store.getState();
    if (!state.layers) return;

    const layer = state.layers.layers.find((l) => l.id === this.stroke.layerId);
    if (!layer || layer.type === 'objects') return;

    const editLayer = layer as { data: { data: Float32Array } | null };
    if (!editLayer.data) return;

    values.forEach((value, index) => {
      editLayer.data!.data[index] = value;
    });

    store.markDirty();
    store.notifyListeners();
  }
}
