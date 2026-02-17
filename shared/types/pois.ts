import { Vector2 } from './world';
import { DomainType } from './domains';

export type POICategory =
  | 'settlement'
  | 'structure'
  | 'terrain'
  | 'special'
  | 'ruins';

export type POISize = 'small' | 'medium' | 'large' | 'massive';

export interface POI {
  id: string;
  name: string;
  position: Vector2;
  iconId: string;
  category: POICategory;
  domain: DomainType | 'neutral';
  size: POISize;
  rotation: number;
  description?: string;
  tags: string[];
}
