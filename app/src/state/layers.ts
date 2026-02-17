import { Layer, LayerStack, EditLayer } from '@shared/types/layers';

export function createDefaultLayers(worldSize: number): LayerStack {
  const layers: Layer[] = [
    {
      id: 'height_delta',
      name: 'Height Edits',
      type: 'height_delta',
      visible: true,
      opacity: 1,
      locked: false,
      zIndex: 1,
      data: {
        width: worldSize,
        height: worldSize,
        data: new Float32Array(worldSize * worldSize)
      }
    },
    {
      id: 'biome_override',
      name: 'Biome Edits',
      type: 'biome_override',
      visible: true,
      opacity: 1,
      locked: false,
      zIndex: 2,
      data: {
        width: worldSize,
        height: worldSize,
        data: new Float32Array(worldSize * worldSize)
      }
    },
    {
      id: 'water_override',
      name: 'Water Edits',
      type: 'water_override',
      visible: true,
      opacity: 1,
      locked: false,
      zIndex: 3,
      data: {
        width: worldSize,
        height: worldSize,
        data: new Float32Array(worldSize * worldSize)
      }
    },
    {
      id: 'objects',
      name: 'Objects',
      type: 'objects',
      visible: true,
      opacity: 1,
      locked: false,
      zIndex: 10,
      objectIds: []
    }
  ];

  return {
    layers,
    activeLayerId: 'height_delta'
  };
}

export function applyEditLayersToHeight(
  baseHeight: Float32Array,
  editLayers: LayerStack
): Float32Array {
  const result = new Float32Array(baseHeight);
  const heightDelta = editLayers.layers.find((l) => l.type === 'height_delta') as
    | EditLayer
    | undefined;

  if (heightDelta?.data) {
    for (let i = 0; i < result.length; i++) {
      result[i] += heightDelta.data.data[i];
      result[i] = Math.max(0, Math.min(1, result[i]));
    }
  }

  return result;
}
