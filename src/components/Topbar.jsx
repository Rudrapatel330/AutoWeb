import React from 'react';
import { Play, Download, Settings, Box, Move, RotateCw, Maximize, Camera, Sun, Type, Image as ImageIcon } from 'lucide-react';
import { useStore } from '../store';
import { generateCode, downloadCode } from '../exporter';

const Topbar = () => {
  const addObject = useStore(state => state.addObject);
  const setSelectedId = useStore(state => state.setSelectedId);
  const objects = useStore(state => state.objects);
  const keyframes = useStore(state => state.keyframes);
  const visuals = useStore(state => state.visuals);
  const transformMode = useStore(state => state.transformMode);
  const setTransformMode = useStore(state => state.setTransformMode);
  const viewMode = useStore(state => state.viewMode);
  const setViewMode = useStore(state => state.setViewMode);
  const rightSidebarMode = useStore(state => state.rightSidebarMode);
  const setRightSidebarMode = useStore(state => state.setRightSidebarMode);
  const setShowExportModal = useStore(state => state.setShowExportModal);

  const handleExport = () => {
    const code = generateCode(objects, keyframes, visuals);
    setShowExportModal(true, code);
  };

  return (
    <div className="glass-panel" style={{ height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', zIndex: 10 }}>
      <div style={{ fontWeight: 'bold', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ width: '24px', height: '24px', background: 'var(--accent)', borderRadius: '4px' }}></div>
        3D Web Builder
      </div>
      
      <div style={{ flex: 1 }} />

      <div style={{ display: 'flex', gap: '5px', background: 'var(--bg-dark)', padding: '4px', borderRadius: '6px' }}>
        <button className={`btn ${viewMode === '3d' ? 'btn-primary' : ''}`} onClick={() => setViewMode('3d')}>3D Editor</button>
        <button className={`btn ${viewMode === 'preview' ? 'btn-primary' : ''}`} onClick={() => setViewMode('preview')}>UI Preview</button>
      </div>

      <div style={{ display: 'flex', gap: '5px', background: 'var(--bg-dark)', padding: '4px', borderRadius: '6px', marginLeft: '10px' }}>
        <button 
          className={`btn ${rightSidebarMode === 'css' ? 'btn-primary' : ''}`} 
          onClick={() => setRightSidebarMode(rightSidebarMode === 'css' ? 'properties' : 'css')}
        >
          ✨ CSS Effects
        </button>
        <button 
          className={`btn ${rightSidebarMode === 'visuals' ? 'btn-primary' : ''}`} 
          onClick={() => setRightSidebarMode(rightSidebarMode === 'visuals' ? 'properties' : 'visuals')}
        >
          🌈 Visuals
        </button>
      </div>

      <div style={{ display: 'flex', gap: '5px', background: 'var(--bg-dark)', padding: '4px', borderRadius: '6px', margin: '0 10px' }}>
        <button className={`btn ${transformMode === 'translate' ? 'btn-primary' : ''}`} onClick={() => setTransformMode('translate')}><Move size={16}/></button>
        <button className={`btn ${transformMode === 'rotate' ? 'btn-primary' : ''}`} onClick={() => setTransformMode('rotate')}><RotateCw size={16}/></button>
        <button className={`btn ${transformMode === 'scale' ? 'btn-primary' : ''}`} onClick={() => setTransformMode('scale')}><Maximize size={16}/></button>
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button className="btn"><Play size={16} /> Play</button>
        <button className="btn btn-primary" onClick={handleExport}><Download size={16} /> Export</button>
        <button className="btn"><Settings size={16} /></button>
      </div>
    </div>
  );
};

export default Topbar;
