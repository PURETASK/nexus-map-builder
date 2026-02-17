import { Vector2 } from './world';

export interface ObjectSelection {
  objectIds: string[];
}

export interface PlacedObject {
  id: string;
  assetId: string;
  position: Vector2;
  rotation: number;
  scale: number;
  opacity: number;
  zOrder: number;
  locked: boolean;
  layerId: string;
}
