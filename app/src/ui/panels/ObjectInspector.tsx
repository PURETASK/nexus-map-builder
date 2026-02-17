import React, { useEffect, useState } from 'react';
import { store } from '../../state/store';

export const ObjectInspector: React.FC = () => {
  const [selection, setSelection] = useState(store.getState().selection);
  const [objects, setObjects] = useState(store.getState().objects);

  useEffect(() => {
    return store.subscribe((state) => {
      setSelection(state.selection);
      setObjects(state.objects);
    });
  }, []);

  if (selection.objectIds.length === 0) {
    return (
      <div style={{ marginTop: '15px' }}>
        <h4>No Selection</h4>
        <p style={{ fontSize: '12px', color: '#888' }}>Select an object to edit</p>
      </div>
    );
  }

  const selectedObject = objects.find((o) => o.id === selection.objectIds[0]);
  if (!selectedObject) return null;

  return (
    <div style={{ marginTop: '15px' }}>
      <h4 style={{ marginBottom: '10px' }}>Object Properties</h4>
      <div style={{ fontSize: '12px' }}>
        <div style={{ marginBottom: '8px' }}>
          <label>Position: ({Math.round(selectedObject.position.x)}, {Math.round(selectedObject.position.y)})</label>
        </div>
        <div style={{ marginBottom: '8px' }}>
          <label>Rotation: {selectedObject.rotation}°</label>
        </div>
        <div style={{ marginBottom: '8px' }}>
          <label>Scale: {selectedObject.scale.toFixed(2)}x</label>
        </div>
        <button
          onClick={() => store.deleteSelectedObjects()}
          style={{
            width: '100%',
            marginTop: '10px',
            background: '#cc3333',
            color: '#fff',
            border: 'none',
            padding: '8px',
            cursor: 'pointer',
            borderRadius: '3px'
          }}
        >
          Delete Object
        </button>
      </div>
    </div>
  );
};
