import { Vector2 } from '@shared/types/world';
import { PlacedObject } from '@shared/types/objects';

interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export class Quadtree {
  private maxObjects = 10;
  private maxLevels = 5;
  private level: number;
  private bounds: Bounds;
  private objects: PlacedObject[] = [];
  private nodes: Quadtree[] = [];

  constructor(level: number, bounds: Bounds) {
    this.level = level;
    this.bounds = bounds;
  }

  clear(): void {
    this.objects = [];
    this.nodes.forEach((node) => node.clear());
    this.nodes = [];
  }

  private split(): void {
    const subWidth = this.bounds.width / 2;
    const subHeight = this.bounds.height / 2;
    const x = this.bounds.x;
    const y = this.bounds.y;

    this.nodes[0] = new Quadtree(this.level + 1, {
      x: x + subWidth,
      y,
      width: subWidth,
      height: subHeight
    });
    this.nodes[1] = new Quadtree(this.level + 1, { x, y, width: subWidth, height: subHeight });
    this.nodes[2] = new Quadtree(this.level + 1, {
      x,
      y: y + subHeight,
      width: subWidth,
      height: subHeight
    });
    this.nodes[3] = new Quadtree(this.level + 1, {
      x: x + subWidth,
      y: y + subHeight,
      width: subWidth,
      height: subHeight
    });
  }

  private getIndex(obj: PlacedObject): number {
    const verticalMidpoint = this.bounds.x + this.bounds.width / 2;
    const horizontalMidpoint = this.bounds.y + this.bounds.height / 2;
    const topQuadrant = obj.position.y < horizontalMidpoint;
    const bottomQuadrant = obj.position.y > horizontalMidpoint;

    if (obj.position.x < verticalMidpoint) {
      if (topQuadrant) return 1;
      if (bottomQuadrant) return 2;
    } else if (obj.position.x > verticalMidpoint) {
      if (topQuadrant) return 0;
      if (bottomQuadrant) return 3;
    }
    return -1;
  }

  insert(obj: PlacedObject): void {
    if (this.nodes.length > 0) {
      const index = this.getIndex(obj);
      if (index !== -1) {
        this.nodes[index].insert(obj);
        return;
      }
    }

    this.objects.push(obj);

    if (this.objects.length > this.maxObjects && this.level < this.maxLevels) {
      if (this.nodes.length === 0) this.split();

      let i = 0;
      while (i < this.objects.length) {
        const index = this.getIndex(this.objects[i]);
        if (index !== -1) {
          this.nodes[index].insert(this.objects.splice(i, 1)[0]);
        } else {
          i++;
        }
      }
    }
  }

  retrieve(point: Vector2): PlacedObject[] {
    const returnObjects = [...this.objects];

    if (this.nodes.length > 0) {
      const index = this.getIndex({ position: point } as PlacedObject);
      if (index !== -1) {
        returnObjects.push(...this.nodes[index].retrieve(point));
      } else {
        this.nodes.forEach((node) => {
          returnObjects.push(...node.retrieve(point));
        });
      }
    }

    return returnObjects;
  }
}
