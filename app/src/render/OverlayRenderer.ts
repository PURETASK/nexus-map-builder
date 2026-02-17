import { POI } from '@shared/types/pois';
import { Road } from '@shared/types/roads';
import { Label } from '@shared/types/labels';
import { DOMAIN_DEFINITIONS } from '@shared/types/domains';
import { BUILT_IN_ICONS } from '../data/icons';

function worldToScreen(
  worldX: number,
  worldY: number,
  worldSize: number,
  pan: { x: number; y: number },
  zoom: number,
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number } {
  const ndcX = (worldX / worldSize) * 2 - 1;
  const ndcY = 1 - (worldY / worldSize) * 2;
  const screenX = ((ndcX * zoom + pan.x + 1) * 0.5) * canvasWidth;
  const screenY = ((ndcY * zoom + pan.y + 1) * 0.5) * canvasHeight;
  return { x: screenX, y: screenY };
}

function drawPOI(
  ctx: CanvasRenderingContext2D,
  poi: POI,
  worldSize: number,
  pan: { x: number; y: number },
  zoom: number,
  canvasWidth: number,
  canvasHeight: number
): void {
  const { x, y } = worldToScreen(
    poi.position.x,
    poi.position.y,
    worldSize,
    pan,
    zoom,
    canvasWidth,
    canvasHeight
  );

  const iconSize = poi.size === 'massive' ? 32 : poi.size === 'large' ? 24 : poi.size === 'medium' ? 18 : 12;
  const half = iconSize / 2;

  const domain = poi.domain === 'neutral' ? null : DOMAIN_DEFINITIONS[poi.domain as keyof typeof DOMAIN_DEFINITIONS];
  const color = domain?.color ?? '#888888';

  const icon = BUILT_IN_ICONS.find((i) => i.id === poi.iconId);

  ctx.save();

  ctx.translate(x, y);
  ctx.rotate((poi.rotation * Math.PI) / 180);

  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, half - 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (icon?.name) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `${Math.max(8, half)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icon.name.charAt(0).toUpperCase(), 0, 0);
  }

  ctx.restore();
}

function drawRoad(
  ctx: CanvasRenderingContext2D,
  road: Road,
  worldSize: number,
  pan: { x: number; y: number },
  zoom: number,
  canvasWidth: number,
  canvasHeight: number
): void {
  if (road.points.length < 2) return;

  ctx.save();

  ctx.strokeStyle = road.color;
  ctx.lineWidth = Math.max(1, road.width * zoom);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (road.dashed) ctx.setLineDash([6, 4]);

  ctx.beginPath();
  const first = worldToScreen(
    road.points[0].x,
    road.points[0].y,
    worldSize,
    pan,
    zoom,
    canvasWidth,
    canvasHeight
  );
  ctx.moveTo(first.x, first.y);
  for (let i = 1; i < road.points.length; i++) {
    const p = worldToScreen(
      road.points[i].x,
      road.points[i].y,
      worldSize,
      pan,
      zoom,
      canvasWidth,
      canvasHeight
    );
    ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();

  ctx.restore();
}

function drawLabel(
  ctx: CanvasRenderingContext2D,
  label: Label,
  worldSize: number,
  pan: { x: number; y: number },
  zoom: number,
  canvasWidth: number,
  canvasHeight: number
): void {
  const { x, y } = worldToScreen(
    label.position.x,
    label.position.y,
    worldSize,
    pan,
    zoom,
    canvasWidth,
    canvasHeight
  );

  const s = label.style;
  const size = Math.max(10, s.size * zoom * 0.5);
  const fontFamily = s.font === 'serif' ? 'Georgia' : s.font === 'fantasy' ? 'Papyrus' : 'sans-serif';
  const font = `${s.italic ? 'italic ' : ''}${s.bold ? 'bold ' : ''}${size}px ${fontFamily}`;

  ctx.save();

  ctx.font = font;
  const text = s.uppercase ? label.text.toUpperCase() : label.text;
  ctx.textAlign = label.anchor === 'center' ? 'center' : label.anchor === 'left' ? 'left' : 'right';
  ctx.textBaseline = label.anchor === 'top' ? 'top' : label.anchor === 'bottom' ? 'bottom' : 'middle';

  ctx.globalAlpha = s.opacity;

  if (s.outlineWidth > 0) {
    ctx.strokeStyle = s.outlineColor;
    ctx.lineWidth = s.outlineWidth;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = s.color;
  ctx.fillText(text, x, y);

  ctx.restore();
}

export interface OverlayOptions {
  pois: POI[];
  roads: Road[];
  labels: Label[];
  worldSize: number;
  pan: { x: number; y: number };
  zoom: number;
}

export class OverlayRenderer {
  render(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    options: OverlayOptions
  ): void {
    const { pois, roads, labels, worldSize, pan, zoom } = options;
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    roads.forEach((r) => drawRoad(ctx, r, worldSize, pan, zoom, w, h));
    pois.forEach((p) => drawPOI(ctx, p, worldSize, pan, zoom, w, h));
    labels.forEach((l) => drawLabel(ctx, l, worldSize, pan, zoom, w, h));
  }
}
