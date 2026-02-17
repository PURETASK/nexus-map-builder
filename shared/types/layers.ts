export interface LayerBase {
  id: string;
  name: string;
  visible: boolean;
  opacity: number;
  locked: boolean;
  zIndex: number;
}

export interface EditLayer extends LayerBase {
  type: 'height_delta' | 'biome_override' | 'water_override';
  data: {
    width: number;
    height: number;
    data: Float32Array;
  } | null;
  mask?: Uint8Array;
}

export interface ObjectLayer extends LayerBase {
  type: 'objects';
  objectIds: string[];
}

export type Layer = EditLayer | ObjectLayer;

export interface LayerStack {
  layers: Layer[];
  activeLayerId: string | null;
}
