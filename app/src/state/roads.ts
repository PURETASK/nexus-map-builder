import { Road, RoadStyle } from '@shared/types/roads';
import { Vector2 } from '@shared/types/world';

export function createRoad(
  points: Vector2[],
  style: RoadStyle = 'road'
): Road {
  return {
    id: `road_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    points: points.map((p) => ({ ...p })),
    style,
    width: style === 'path' ? 2 : style === 'highway' ? 6 : 4,
    color: style === 'ley_line' ? '#6699ff' : '#886644',
    dashed: style === 'path'
  };
}
