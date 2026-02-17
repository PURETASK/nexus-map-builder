import React, { useEffect, useState } from 'react';
import { store } from '../../state/store';

export const LayerPanel: React.FC = () => {
  const [layers, setLayers] = useState(store.getState().layers);

  useEffect(() => {
    return store.subscribe((state) => setLayers(state.layers));
  }, []);

  const handleToggleVisibility = (layerId: string) => {
    const layer = layers.layers.find((l) => l.id === layerId);
    if (!layer) return;
    layer.visible = !layer.visible;
    store.setState({ layers: { ...layers } });
  };

  const handleSelectLayer = (layerId: string) => {
    store.setState({ layers: { ...layers, activeLayerId: layerId } });
  };

  return (
    <div style={{ marginTop: '15px' }}>
      <h4 style={{ marginBottom: '10px' }}>Edit Layers</h4>
      <div
        style={{
          border: '1px solid #444',
          borderRadius: '3px',
          overflow: 'hidden'
        }}
      >
        {[...layers.layers].reverse().map((layer) => (
          <div
            key={layer.id}
            onClick={() => handleSelectLayer(layer.id)}
            style={{
              padding: '8px',
              background: layer.id === layers.activeLayerId ? '#3a3a3a' : '#2a2a2a',
              borderBottom: '1px solid #444',
              cursor: 'pointer',
              userSelect: 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                checked={layer.visible}
                onChange={(e) => {
                  e.stopPropagation();
                  handleToggleVisibility(layer.id);
                }}
              />
              <span style={{ flex: 1 }}>{layer.name}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
