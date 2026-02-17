import { Tool } from './tools/Tool';
import { SelectTool } from './tools/SelectTool';
import { BrushTool } from './tools/BrushTool';
import { StampTool } from './tools/StampTool';
import { InfluenceBrushTool } from './tools/InfluenceBrushTool';
import { POITool } from './tools/POITool';
import { RoadTool } from './tools/RoadTool';
import { LabelTool } from './tools/LabelTool';
import { ToolType } from '@shared/types/tools';
import { store } from '../state/store';
import { Vector2 } from '@shared/types/world';

export class ToolManager {
  private tools = new Map<ToolType, Tool>();
  private activeTool: Tool | null = null;
  private context: {
    worldSize: number;
    canvas: HTMLCanvasElement;
    getWorldCoordinates: (screenX: number, screenY: number) => Vector2;
  } | null = null;

  constructor() {
    this.tools.set('select', new SelectTool());
    this.tools.set('brush', new BrushTool());
    this.tools.set('stamp', new StampTool());
    this.tools.set('influence', new InfluenceBrushTool());
    this.tools.set('poi', new POITool());
    this.tools.set('road', new RoadTool());
    this.tools.set('label', new LabelTool());
  }

  setContext(canvas: HTMLCanvasElement, worldSize: number): void {
    this.context = {
      worldSize,
      canvas,
      getWorldCoordinates: (screenX: number, screenY: number) => {
        const rect = canvas.getBoundingClientRect();
        const pan = store.getState().view.pan;
        const zoom = store.getState().view.zoom;
        const x = ((screenX - rect.left) / rect.width) * 2 - 1;
        const y = 1 - ((screenY - rect.top) / rect.height) * 2;
        const worldX = ((x - pan.x) / zoom + 1) * 0.5 * worldSize;
        const worldY = ((y - pan.y) / zoom + 1) * 0.5 * worldSize;
        return { x: worldX, y: worldY };
      }
    };
    this.tools.forEach((t) => t.setContext(this.context!));
  }

  setActiveTool(type: ToolType): void {
    if (this.activeTool) this.activeTool.deactivate();
    this.activeTool = this.tools.get(type) || null;
    if (this.activeTool) this.activeTool.activate();
    const current = store.getState().toolState.activeTool;
    if (current !== type) {
      store.setState({
        toolState: { ...store.getState().toolState, activeTool: type }
      });
    }
  }

  getActiveTool(): Tool | null {
    return this.activeTool;
  }

  getActiveToolType(): ToolType {
    return store.getState().toolState.activeTool;
  }

  handleMouseDown(e: MouseEvent): void {
    this.activeTool?.onMouseDown(e);
  }

  handleMouseMove(e: MouseEvent): void {
    this.activeTool?.onMouseMove(e);
  }

  handleMouseUp(e: MouseEvent): void {
    this.activeTool?.onMouseUp(e);
  }

  handleKeyDown(e: KeyboardEvent): void {
    this.activeTool?.onKeyDown(e);
  }

  handleKeyUp(e: KeyboardEvent): void {
    this.activeTool?.onKeyUp(e);
  }

  handleWheel(e: WheelEvent): void {
    const state = store.getState();
    if (state.toolState.activeTool === 'stamp') {
      const stampTool = this.tools.get('stamp') as StampTool;
      stampTool?.onWheel?.(e);
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.activeTool?.render(ctx);
  }
}
