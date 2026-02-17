import React from 'react';
import { TopMenu } from './TopMenu';
import { LeftPanel } from './LeftPanel';
import { RightPanel } from './RightPanel';
import { StatusBar } from './StatusBar';
import { Canvas } from './Canvas';

export const App: React.FC = () => {
  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: '#1a1a1a'
      }}
    >
      <TopMenu />
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <LeftPanel />
        <div style={{ flex: 1, position: 'relative' }}>
          <Canvas />
        </div>
        <RightPanel />
      </div>
      <StatusBar />
    </div>
  );
};
