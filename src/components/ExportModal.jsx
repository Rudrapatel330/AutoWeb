import React from 'react';
import { useStore } from '../store';
import { X, Copy } from 'lucide-react';

const ExportModal = () => {
  const { showExportModal, exportCode, setShowExportModal } = useStore();

  if (!showExportModal) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(exportCode);
    alert('Code copied to clipboard! You can paste this into any .html file.');
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
      <div className="glass-panel" style={{ width: '80%', maxWidth: '800px', height: '80%', display: 'flex', flexDirection: 'column', borderRadius: '12px', overflow: 'hidden' }}>
        
        <div style={{ padding: '15px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Generated Website Code</h2>
          <button className="btn" onClick={() => setShowExportModal(false)} style={{ padding: '5px' }}><X size={16} /></button>
        </div>
        
        <div style={{ flex: 1, padding: '20px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '10px', fontSize: '14px' }}>
            Since your browser is blocking local downloads, you can copy the fully generated code below. Save this code into a <strong>NEW</strong> file (e.g., <code>my-site.html</code>) on your computer, and open it to see your animated website! <br/> ⚠️ <strong>Do not overwrite your project's index.html file.</strong>
          </p>
          <textarea 
            readOnly 
            value={exportCode}
            style={{ flex: 1, width: '100%', background: 'rgba(0,0,0,0.5)', color: '#10b981', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '15px', fontFamily: 'monospace', fontSize: '13px', resize: 'none', outline: 'none' }}
          />
        </div>

        <div style={{ padding: '15px 20px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button className="btn" onClick={() => setShowExportModal(false)}>Close</button>
          <button className="btn btn-primary" onClick={handleCopy}><Copy size={16} /> Copy Code</button>
        </div>
        
      </div>
    </div>
  );
};

export default ExportModal;
