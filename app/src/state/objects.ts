import { PlacedObject } from '@shared/types/objects';
import { Vector2 } from '@shared/types/world';

export function createObject(
  assetId: string,
  position: Vector2,
  layerId = 'objects'
): PlacedObject {
  return {
    id: `obj_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    assetId,
    position: { ...position },
    rotation: 0,
    scale: 1,
    opacity: 1,
    zOrder: 0,
    locked: false,
    layerId
  };
}
