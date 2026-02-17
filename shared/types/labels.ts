import { Vector2 } from './world';

export type LabelCategory = 'region' | 'city' | 'water' | 'mountain' | 'custom';

export interface LabelStyle {
  font: 'serif' | 'sans-serif' | 'fantasy';
  size: number;
  color: string;
  outlineColor: string;
  outlineWidth: number;
  opacity: number;
  uppercase: boolean;
  italic: boolean;
  bold: boolean;
}

export interface Label {
  id: string;
  text: string;
  position: Vector2;
  category: LabelCategory;
  style: LabelStyle;
  anchor: 'center' | 'left' | 'right' | 'top' | 'bottom';
  rotation?: number;
}

export const LABEL_PRESETS: Record<LabelCategory, LabelStyle> = {
  region: {
    font: 'serif',
    size: 36,
    color: '#333333',
    outlineColor: '#ffffff',
    outlineWidth: 3,
    opacity: 1,
    uppercase: true,
    italic: false,
    bold: true
  },
  city: {
    font: 'serif',
    size: 20,
    color: '#222222',
    outlineColor: '#ffffff',
    outlineWidth: 2,
    opacity: 1,
    uppercase: false,
    italic: false,
    bold: false
  },
  water: {
    font: 'sans-serif',
    size: 18,
    color: '#2266aa',
    outlineColor: '#ffffff',
    outlineWidth: 2,
    opacity: 0.9,
    uppercase: false,
    italic: true,
    bold: false
  },
  mountain: {
    font: 'sans-serif',
    size: 16,
    color: '#666666',
    outlineColor: '#ffffff',
    outlineWidth: 2,
    opacity: 1,
    uppercase: true,
    italic: false,
    bold: false
  },
  custom: {
    font: 'sans-serif',
    size: 18,
    color: '#000000',
    outlineColor: '#ffffff',
    outlineWidth: 2,
    opacity: 1,
    uppercase: false,
    italic: false,
    bold: false
  }
};
