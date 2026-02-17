import { POI } from '@shared/types/pois';
import { Vector2 } from '@shared/types/world';
import { DomainType } from '@shared/types/domains';

export function createPOI(
  iconId: string,
  position: Vector2,
  name = 'Unnamed',
  domain: DomainType | 'neutral' = 'neutral'
): POI {
  return {
    id: `poi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name,
    position: { ...position },
    iconId,
    category: 'settlement',
    domain,
    size: 'medium',
    rotation: 0,
    tags: []
  };
}
