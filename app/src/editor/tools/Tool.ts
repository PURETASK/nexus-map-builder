import { Vector2 } from '@shared/types/world';

export interface ToolContext {
  worldSize: number;
  canvas: HTMLCanvasElement;
  getWorldCoordinates: (screenX: number, screenY: number) => Vector2;
}

export abstract class Tool {
  protected context: ToolContext | null = null;

  setContext(context: ToolContext): void {
    this.context = context;
  }

  abstract onMouseDown(e: MouseEvent): void;
  abstract onMouseMove(e: MouseEvent): void;
  abstract onMouseUp(e: MouseEvent): void;
  abstract onKeyDown(e: KeyboardEvent): void;
  abstract onKeyUp(e: KeyboardEvent): void;

  activate(): void {}
  deactivate(): void {}
  render(_ctx: CanvasRenderingContext2D): void {}
  onWheel?(_e: WheelEvent): void;
}
