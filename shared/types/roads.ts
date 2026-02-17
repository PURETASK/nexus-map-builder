import { Vector2 } from './world';

export type RoadStyle = 'path' | 'road' | 'highway' | 'trade_route' | 'ley_line';

export interface Road {
  id: string;
  name?: string;
  points: Vector2[];
  style: RoadStyle;
  width: number;
  color: string;
  dashed: boolean;
}
