import React from 'react';
import './App.css';
import Topbar from './components/Topbar';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import SceneCanvas from './components/SceneCanvas';
import Timeline from './components/Timeline';
import ExportModal from './components/ExportModal';

function App() {
  return (
    <>
      <ExportModal />
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw' }}>
      <Topbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <LeftSidebar />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <SceneCanvas />
          <Timeline />
        </div>
        <RightSidebar />
      </div>
    </div>
    </>
  );
}

export default App;
