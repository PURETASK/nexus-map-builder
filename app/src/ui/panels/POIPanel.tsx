import React, { useEffect, useState } from 'react';
import { store } from '../../state/store';
import { BUILT_IN_ICONS } from '../../data/icons';
import { DOMAIN_DEFINITIONS } from '@shared/types/domains';

export const POIPanel: React.FC = () => {
  const [selectedIconId, setSelectedIconId] = useState<string | null>(
    store.getState().toolState.selectedPOIIconId
  );

  useEffect(() => {
    return store.subscribe((state) => setSelectedIconId(state.toolState.selectedPOIIconId));
  }, []);

  if (store.getState().toolState.activeTool !== 'poi') return null;

  const handleSelect = (iconId: string) => {
    store.setState({
      toolState: { ...store.getState().toolState, selectedPOIIconId: iconId }
    });
  };

  const icons = BUILT_IN_ICONS;

  return (
    <div style={{ marginTop: '15px' }}>
      <h4 style={{ marginBottom: '10px' }}>POI Icons</h4>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '6px',
          maxHeight: '200px',
          overflow: 'auto'
        }}
      >
        {icons.map((icon) => (
          <button
            key={icon.id}
            onClick={() => handleSelect(icon.id)}
            title={icon.name}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '4px',
              background:
                selectedIconId === icon.id
                  ? (DOMAIN_DEFINITIONS[icon.domain as keyof typeof DOMAIN_DEFINITIONS]?.color ??
                    '#666')
                  : '#3a3a3a',
              border: selectedIconId === icon.id ? '2px solid #fff' : '1px solid #555',
              color: '#fff',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            {icon.name.charAt(0)}
          </button>
        ))}
      </div>
    </div>
  );
};
