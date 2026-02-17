export class ViewportController {
  private canvas: HTMLCanvasElement;
  private pan = { x: 0, y: 0 };
  private zoom = 1.0;
  private isDragging = false;
  private lastMouse = { x: 0, y: 0 };
  private onChange: () => void;

  constructor(canvas: HTMLCanvasElement, onChange: () => void) {
    this.canvas = canvas;
    this.onChange = onChange;
    this.setupEvents();
  }

  private setupEvents(): void {
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    this.canvas.addEventListener('mousemove', this.onMouseMove);
    this.canvas.addEventListener('mouseup', this.onMouseUp);
    this.canvas.addEventListener('mouseleave', this.onMouseUp);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });
  }

  private onMouseDown = (e: MouseEvent): void => {
    if (e.button !== 1 && !e.altKey) return;
    this.isDragging = true;
    this.lastMouse = { x: e.clientX, y: e.clientY };
  };

  private onMouseMove = (e: MouseEvent): void => {
    if (!this.isDragging) return;

    const dx = (e.clientX - this.lastMouse.x) / this.canvas.width * 2;
    const dy = -(e.clientY - this.lastMouse.y) / this.canvas.height * 2;

    this.pan.x += dx;
    this.pan.y += dy;
    this.lastMouse = { x: e.clientX, y: e.clientY };
    this.onChange();
  };

  private onMouseUp = (): void => {
    this.isDragging = false;
  };

  private onWheel = (e: WheelEvent): void => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    this.zoom *= delta;
    this.zoom = Math.max(0.1, Math.min(10, this.zoom));
    this.onChange();
  };

  getPan(): { x: number; y: number } {
    return { ...this.pan };
  }

  getZoom(): number {
    return this.zoom;
  }

  destroy(): void {
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    this.canvas.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mouseup', this.onMouseUp);
    this.canvas.removeEventListener('mouseleave', this.onMouseUp);
    this.canvas.removeEventListener('wheel', this.onWheel);
  }
}
