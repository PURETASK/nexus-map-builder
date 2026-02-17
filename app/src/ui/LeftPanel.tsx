import React, { useState, useEffect } from 'react';
import { store } from '../state/store';
import { LayerPanel } from './panels/LayerPanel';
import { ToolInspector } from './panels/ToolInspector';
import { DomainPanel } from './panels/DomainPanel';
import { POIPanel } from './panels/POIPanel';
import { RoadPanel } from './panels/RoadPanel';
import { LabelPanel } from './panels/LabelPanel';
import { StylePanel } from './panels/StylePanel';
import { ToolType } from '@shared/types/tools';

export const LeftPanel: React.FC = () => {
  const [seed, setSeed] = useState('');
  const [activeTool, setActiveTool] = useState<ToolType>(store.getState().toolState.activeTool);

  useEffect(() => {
    return store.subscribe((state) => setActiveTool(state.toolState.activeTool));
  }, []);

  const handleGenerate = () => {
    const s = seed ? parseInt(seed, 10) : Math.floor(Math.random() * 1000000);
    store.generateWorld(s);
  };

  const handleToolChange = (tool: ToolType) => {
    store.setState({
      toolState: { ...store.getState().toolState, activeTool: tool }
    });
  };

  const tools: { type: ToolType; label: string; icon: string }[] = [
    { type: 'select', label: 'Select', icon: '⬚' },
    { type: 'brush', label: 'Brush', icon: '🖌' },
    { type: 'stamp', label: 'Stamp', icon: '📍' },
    { type: 'influence', label: 'Domain Influence', icon: '🌐' },
    { type: 'poi', label: 'POI', icon: '📍' },
    { type: 'road', label: 'Road', icon: '🛤' },
    { type: 'label', label: 'Label', icon: '🏷' }
  ];

  return (
    <div
      style={{
        width: '250px',
        background: '#2a2a2a',
        borderRight: '1px solid #444',
        padding: '15px',
        color: '#fff',
        overflow: 'auto'
      }}
    >
      <h3>Tools</h3>
      <div style={{ display: 'flex', gap: '5px', marginBottom: '20px' }}>
        {tools.map((tool) => (
          <button
            key={tool.type}
            onClick={() => handleToolChange(tool.type)}
            title={tool.label}
            style={{
              flex: 1,
              padding: '10px',
              background: activeTool === tool.type ? '#4a4a4a' : '#3a3a3a',
              border: activeTool === tool.type ? '2px solid #666' : '1px solid #555',
              color: '#fff',
              cursor: 'pointer',
              borderRadius: '4px',
              fontSize: '16px'
            }}
          >
            {tool.icon}
          </button>
        ))}
      </div>

      <h3>Generation</h3>
      <div style={{ marginBottom: '10px' }}>
        <label>Seed:</label>
        <input
          type="number"
          value={seed}
          onChange={(e) => setSeed(e.target.value)}
          placeholder="Random"
          style={{ width: '100%', marginTop: '5px', padding: '5px' }}
        />
      </div>
      <button onClick={handleGenerate} style={{ width: '100%' }}>
        Generate World
      </button>

      <ToolInspector />
      <DomainPanel />
      <POIPanel />
      <RoadPanel />
      <LabelPanel />
      <StylePanel />
      <LayerPanel />
    </div>
  );
};
