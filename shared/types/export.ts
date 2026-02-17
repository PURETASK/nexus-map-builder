export type ExportFormat = 'png' | 'pdf' | 'svg' | 'tiles';

export const EXPORT_RESOLUTION_PRESETS = [
  { label: '512 × 512', value: 512 },
  { label: '1024 × 1024', value: 1024 },
  { label: '2048 × 2048', value: 2048 },
  { label: '4096 × 4096', value: 4096 },
  { label: '8192 × 8192', value: 8192 }
] as const;

export interface ExportOptions {
  format: ExportFormat;
  resolution: number;
  dpi?: number;
  includeOverlay: boolean;
}
