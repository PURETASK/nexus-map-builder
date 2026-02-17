import React, { useState } from 'react';
import { store } from '../../state/store';
import { exportMap, ExportContext } from '../../io/export';
import { ExportFormat, ExportOptions, EXPORT_RESOLUTION_PRESETS } from '@shared/types/export';
import { RENDERING_PRESETS } from '@shared/types/presets';

interface ExportPanelProps {
  onClose: () => void;
}

const FORMAT_LABELS: Record<ExportFormat, string> = {
  png: 'PNG Image',
  pdf: 'PDF Document',
  svg: 'SVG Vector',
  tiles: 'Tile Export (z/x/y)'
};

export const ExportPanel: React.FC<ExportPanelProps> = ({ onClose }) => {
  const [format, setFormat] = useState<ExportFormat>('png');
  const [resolution, setResolution] = useState(2048);
  const [includeOverlay, setIncludeOverlay] = useState(true);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const state = store.getState();
  const hasWorld = !!state.world;

  const handleExport = async () => {
    if (!state.world) return;
    setError(null);
    setProgress(0);

    const ctx: ExportContext = {
      world: state.world,
      layers: state.layers,
      pois: state.pois,
      roads: state.roads,
      labels: state.labels,
      presetId: state.activePreset
    };

    const options: ExportOptions = {
      format,
      resolution,
      includeOverlay,
      dpi: 72
    };

    try {
      const result = await exportMap(ctx, options, setProgress);
      if (result.success) {
        alert(`Exported successfully to:\n${result.path}`);
        onClose();
      } else {
        setError(result.error ?? 'Export failed');
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setProgress(null);
    }
  };

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          zIndex: 999
        }}
      />
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '420px',
          background: '#2a2a2a',
          border: '2px solid #444',
          borderRadius: '8px',
          padding: '20px',
          zIndex: 1000,
          color: '#fff'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h3 style={{ margin: 0 }}>Export Map</h3>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '18px' }}>
            ✕
          </button>
        </div>

        {!hasWorld && (
          <p style={{ color: '#f88', marginBottom: '16px' }}>No map loaded. Generate or open a project first.</p>
        )}

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', marginBottom: '4px', color: '#aaa' }}>Format</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as ExportFormat)}
            style={{
              width: '100%',
              padding: '8px',
              background: '#3a3a3a',
              color: '#fff',
              border: '1px solid #555',
              borderRadius: '4px'
            }}
          >
            {(Object.keys(FORMAT_LABELS) as ExportFormat[]).map((f) => (
              <option key={f} value={f}>{FORMAT_LABELS[f]}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', marginBottom: '4px', color: '#aaa' }}>Resolution</label>
          <select
            value={resolution}
            onChange={(e) => setResolution(Number(e.target.value))}
            style={{
              width: '100%',
              padding: '8px',
              background: '#3a3a3a',
              color: '#fff',
              border: '1px solid #555',
              borderRadius: '4px'
            }}
          >
            {EXPORT_RESOLUTION_PRESETS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={includeOverlay}
              onChange={(e) => setIncludeOverlay(e.target.checked)}
            />
            Include POIs, roads & labels
          </label>
        </div>

        {error && (
          <p style={{ color: '#f88', marginBottom: '12px', fontSize: '14px' }}>{error}</p>
        )}

        {progress !== null && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ height: '6px', background: '#333', borderRadius: '3px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${progress}%`,
                  background: '#4a9',
                  transition: 'width 0.2s'
                }}
              />
            </div>
            <span style={{ fontSize: '12px', color: '#888' }}>{Math.round(progress)}%</span>
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', background: '#444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={!hasWorld || progress !== null}
            style={{
              padding: '8px 16px',
              background: hasWorld && progress === null ? '#2a7' : '#555',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: hasWorld && progress === null ? 'pointer' : 'not-allowed'
            }}
          >
            Export
          </button>
        </div>
      </div>
    </>
  );
};
