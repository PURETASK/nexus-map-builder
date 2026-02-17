import React, { useState } from 'react';
import {
  createNewProject,
  saveProject,
  openProject,
  saveProjectAs
} from '../state/actions';
import { store } from '../state/store';
import { AssetBrowser } from './panels/AssetBrowser';
import { ExportPanel } from './panels/ExportPanel';
import { Asset, DomainType } from '@shared/types/assets';

export const TopMenu: React.FC = () => {
  const [showAssetBrowser, setShowAssetBrowser] = useState(false);
  const [showExportPanel, setShowExportPanel] = useState(false);

  const handleNew = () => {
    if (store.getState().isDirty) {
      if (!confirm('Unsaved changes. Continue?')) return;
    }
    createNewProject();
  };

  const handleUndo = () => store.undo();
  const handleRedo = () => store.redo();

  const handleImportAsset = async () => {
    const state = store.getState();
    if (!state.projectPath) {
      alert('Please save project first');
      return;
    }

    const files = await window.electron.dialog.openFile([
      { name: 'Images', extensions: ['png', 'jpg', 'jpeg'] }
    ]);

    if (!files || files.length === 0) return;

    for (const filepath of files) {
      const filename = filepath.split(/[\\/]/).pop() ?? '';
      const name = filename.replace(/\.[^/.]+$/, '');

      let domain: DomainType = 'neutral';
      if (name.toLowerCase().includes('verdance')) domain = 'verdance';
      else if (name.toLowerCase().includes('radiance')) domain = 'radiance';
      else if (name.toLowerCase().includes('sanctuary')) domain = 'sanctuary';
      else if (name.toLowerCase().includes('abyss')) domain = 'abyss';
      else if (name.toLowerCase().includes('tempest')) domain = 'tempest';

      const destPath = `${state.projectPath}/assets/${domain}/${filename}`;
      const result = await window.electron.fs.copyFile(filepath, destPath);

      if (result.success) {
        const asset: Asset = {
          id: `asset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name,
          filename,
          filepath: `assets/${domain}/${filename}`,
          domain,
          category: 'imported',
          tags: [],
          width: 64,
          height: 64,
          thumbnailPath: `thumbs/${filename}`,
          created: new Date().toISOString()
        };
        store.addAsset(asset);
      }
    }

    alert(`Imported ${files.length} asset(s)`);
  };

  return (
    <>
      <div
        style={{
          height: '40px',
          background: '#2a2a2a',
          borderBottom: '1px solid #444',
          display: 'flex',
          alignItems: 'center',
          padding: '0 10px',
          gap: '10px',
          color: '#fff'
        }}
      >
        <button onClick={handleNew}>New</button>
        <button onClick={() => openProject()}>Open</button>
        <button onClick={() => saveProject()}>Save</button>
        <button onClick={() => saveProjectAs()}>Save As</button>
        <span style={{ margin: '0 5px' }}>|</span>
        <button onClick={handleUndo} disabled={!store.canUndo()}>
          Undo
        </button>
        <button onClick={handleRedo} disabled={!store.canRedo()}>
          Redo
        </button>
        <span style={{ margin: '0 5px' }}>|</span>
        <button onClick={handleImportAsset}>Import Asset</button>
        <button onClick={() => setShowAssetBrowser(true)}>Asset Library</button>
        <span style={{ margin: '0 5px' }}>|</span>
        <button onClick={() => setShowExportPanel(true)}>Export</button>
      </div>

      {showAssetBrowser && (
        <AssetBrowser onClose={() => setShowAssetBrowser(false)} />
      )}
      {showExportPanel && (
        <ExportPanel onClose={() => setShowExportPanel(false)} />
      )}
    </>
  );
};
