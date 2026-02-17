import { Label, LabelCategory, LABEL_PRESETS } from '@shared/types/labels';
import { Vector2 } from '@shared/types/world';

export function createLabel(
  text: string,
  position: Vector2,
  category: LabelCategory = 'custom'
): Label {
  return {
    id: `label_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    text,
    position: { ...position },
    category,
    style: { ...LABEL_PRESETS[category] },
    anchor: 'center',
    rotation: 0
  };
}
