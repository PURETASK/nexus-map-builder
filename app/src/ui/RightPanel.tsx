import React, { useEffect, useState } from 'react';
import { store } from '../state/store';
import { ObjectInspector } from './panels/ObjectInspector';

export const RightPanel: React.FC = () => {
  const [layers, setLayers] = useState(store.getState().view.layers);

  useEffect(() => {
    return store.subscribe((state) => setLayers(state.view.layers));
  }, []);

  const toggleLayer = (layer: keyof typeof layers) => {
    const newLayers = { ...layers, [layer]: !layers[layer] };
    store.updateView({ layers: newLayers });
  };

  return (
    <div
      style={{
        width: '250px',
        background: '#2a2a2a',
        borderLeft: '1px solid #444',
        padding: '15px',
        color: '#fff',
        overflow: 'auto'
      }}
    >
      <h3>View Layers</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
        <label>
          <input
            type="checkbox"
            checked={layers.terrain}
            onChange={() => toggleLayer('terrain')}
          />
          {' '}
          Terrain
        </label>
        <label>
          <input
            type="checkbox"
            checked={layers.biomes}
            onChange={() => toggleLayer('biomes')}
          />
          {' '}
          Biomes
        </label>
        <label>
          <input
            type="checkbox"
            checked={layers.rivers}
            onChange={() => toggleLayer('rivers')}
          />
          {' '}
          Rivers
        </label>
        <label>
          <input
            type="checkbox"
            checked={layers.water}
            onChange={() => toggleLayer('water')}
          />
          {' '}
          Water
        </label>
      </div>

      <ObjectInspector />
    </div>
  );
};
