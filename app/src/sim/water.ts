import { Polygon, Vector2 } from '@shared/types/world';

export function extractCoastline(
  waterMask: { width: number; height: number; data: Uint8Array },
  _seaLevel: number
): Polygon[] {
  const { width, height, data } = waterMask;
  const coastlines: Polygon[] = [];
  const visited = new Set<string>();

  const isWater = (x: number, y: number): boolean => {
    if (x < 0 || x >= width || y < 0 || y >= height) return false;
    return data[y * width + x] === 1;
  };

  const isCoast = (x: number, y: number): boolean => {
    if (!isWater(x, y)) return false;
    return !isWater(x - 1, y) || !isWater(x + 1, y) ||
      !isWater(x, y - 1) || !isWater(x, y + 1);
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const key = `${x},${y}`;
      if (visited.has(key)) continue;

      if (isCoast(x, y)) {
        const points: Vector2[] = [];
        const queue: Vector2[] = [{ x, y }];
        visited.add(key);

        while (queue.length > 0 && points.length < 1000) {
          const p = queue.shift()!;
          points.push(p);

          for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const nx = p.x + dx;
            const ny = p.y + dy;
            const nkey = `${nx},${ny}`;
            if (!visited.has(nkey) && isCoast(nx, ny)) {
              visited.add(nkey);
              queue.push({ x: nx, y: ny });
            }
          }
        }

        if (points.length > 10) {
          coastlines.push({ points });
        }
      }
    }
  }

  return coastlines;
}
