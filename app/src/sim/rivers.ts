import { RasterLayer, Polyline, Vector2 } from '@shared/types/world';
import { SeededRandom } from '../gen/noise';

export function generateRivers(
  heightmap: RasterLayer,
  waterMask: { width: number; height: number; data: Uint8Array },
  seed: number,
  count = 20
): Polyline[] {
  const { width, height, data } = heightmap;
  const rng = new SeededRandom(seed + 5000);
  const rivers: Polyline[] = [];

  const getHeight = (x: number, y: number): number => {
    if (x < 0 || x >= width || y < 0 || y >= height) return 999;
    return data[y * width + x];
  };

  const isWater = (x: number, y: number): boolean => {
    if (x < 0 || x >= width || y < 0 || y >= height) return false;
    return waterMask.data[y * width + x] === 1;
  };

  for (let i = 0; i < count; i++) {
    const startX = Math.floor(rng.range(width * 0.2, width * 0.8));
    const startY = Math.floor(rng.range(height * 0.2, height * 0.8));

    if (getHeight(startX, startY) < 0.3 || isWater(startX, startY)) continue;

    const points: Vector2[] = [];
    let x = startX;
    let y = startY;
    const maxSteps = 500;

    for (let step = 0; step < maxSteps; step++) {
      points.push({ x, y });

      if (isWater(x, y)) break;

      let lowestH = getHeight(x, y);
      let nextX = x;
      let nextY = y;

      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const nx = x + dx;
        const ny = y + dy;
        const nh = getHeight(nx, ny);
        if (nh < lowestH) {
          lowestH = nh;
          nextX = nx;
          nextY = ny;
        }
      }

      if (nextX === x && nextY === y) break;

      x = nextX;
      y = nextY;
    }

    if (points.length > 15) {
      rivers.push({ points, width: 1 });
    }
  }

  return rivers;
}
