import React, { useRef, useEffect, useState } from 'react';
import { Clock, Plus, Play, Square, Trash2 } from 'lucide-react';
import { useStore } from '../store';
import EasingGraph, { EASING_PRESETS, getCSS, evaluateEasing } from './EasingGraph';

const Timeline = () => {
  const { selectedId, objects, currentTime, setCurrentTime, isPlaying, setIsPlaying, addKeyframe, autoKeyframe, setAutoKeyframe, keyframes, updateKeyframeEasing, removeKeyframe } = useStore();

  const selectedObj = objects.find(o => o.id === selectedId);
  const [selectedKfTime, setSelectedKfTime] = useState(null); // { time, channel }

  const CHANNELS = [
    { id: 'position', label: 'Position', color: '#3b82f6' },
    { id: 'rotation', label: 'Rotation', color: '#10b981' },
    { id: 'scale', label: 'Scale', color: '#f59e0b' }
  ];

  const handleAddKeyframe = () => {
    if (!selectedObj) return;
    const mode = useStore.getState().transformMode;
    const channel = mode === 'translate' ? 'position' : (mode === 'rotate' ? 'rotation' : 'scale');
    addKeyframe(currentTime, selectedId, channel, [...selectedObj[channel]]);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z' || e.key === 'Z') {
          if (e.shiftKey) {
            useStore.getState().redo();
          } else {
            useStore.getState().undo();
          }
          e.preventDefault();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const renderTrack = (channel) => {
    const channelKfs = selectedId ? (keyframes[selectedId]?.[channel.id] || []) : [];
    const isSelectedChannel = selectedKfTime?.time === currentTime && selectedKfTime?.channel === channel.id;

    return (
      <div key={channel.id} style={{ display: 'flex', alignItems: 'center', height: '28px', position: 'relative', background: 'rgba(255,255,255,0.02)' }}>
        <div style={{ width: '100px', fontSize: '10px', color: channel.color, paddingLeft: '10px', fontWeight: 'bold' }}>{channel.label}</div>
        <div style={{ flex: 1, position: 'relative', height: '100%', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          {channelKfs.map(k => (
            <div
              key={k.time}
              onClick={(e) => { e.stopPropagation(); setSelectedKfTime({ time: k.time, channel: channel.id }); setCurrentTime(k.time); }}
              style={{
                position: 'absolute',
                left: `${(k.time / 10) * 100}%`,
                top: '50%',
                transform: 'translate(-50%, -50%) rotate(45deg)',
                width: (selectedKfTime?.time === k.time && selectedKfTime?.channel === channel.id) ? '10px' : '7px',
                height: (selectedKfTime?.time === k.time && selectedKfTime?.channel === channel.id) ? '10px' : '7px',
                background: (selectedKfTime?.time === k.time && selectedKfTime?.channel === channel.id) ? '#fff' : channel.color,
                cursor: 'pointer',
                boxShadow: (selectedKfTime?.time === k.time && selectedKfTime?.channel === channel.id) ? `0 0 10px ${channel.color}` : 'none',
                zIndex: (selectedKfTime?.time === k.time && selectedKfTime?.channel === channel.id) ? 2 : 1
              }}
              title={`Time: ${k.time}s | Easing: ${k.easing || 'ease-out'}`}
            />
          ))}
        </div>
      </div>
    );
  };

  // Playback Loop
  const requestRef = useRef();
  const prevTimeRef = useRef();

  const animate = time => {
    if (prevTimeRef.current != undefined) {
      const deltaTime = (time - prevTimeRef.current) / 1000;
      setCurrentTime(parseFloat(((useStore.getState().currentTime + deltaTime) % 10).toFixed(2)));
    }
    prevTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      cancelAnimationFrame(requestRef.current);
      prevTimeRef.current = undefined;
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [isPlaying]);

  const [showEasingPopup, setShowEasingPopup] = useState(false);
  const easingWindowRef = useRef(null);

  const openEasingWindow = () => {
    if (easingWindowRef.current && !easingWindowRef.current.closed) {
      easingWindowRef.current.focus();
      return;
    }

    const currentKf = selectedId && selectedKfTime ? keyframes[selectedId]?.[selectedKfTime.channel]?.find(k => k.time === selectedKfTime.time) : null;
    const currentEasing = currentKf?.easing || 'ease-out';

    const popup = window.open('', 'EasingCurve', 'width=380,height=580,left=100,top=100,resizable=yes');
    easingWindowRef.current = popup;

    const htmlContent = `<!DOCTYPE html>
<html><head><title>Easing Curve Editor</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #0f0f23; color: #e2e8f0; font-family: -apple-system, BlinkMacSystemFont, sans-serif; padding: 16px; }
  h2 { font-size: 13px; color: #f59e0b; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 12px; }
  canvas { border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); display: block; margin: 0 auto 16px; }
  .presets { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin-bottom: 16px; }
  .presets button { padding: 8px; font-size: 11px; background: rgba(255,255,255,0.05); color: #94a3b8; border: 1px solid rgba(255,255,255,0.1); border-radius: 5px; cursor: pointer; transition: all 0.15s; }
  .presets button:hover { background: rgba(245,158,11,0.2); color: #fff; }
  .presets button.active { background: #f59e0b; color: #000; font-weight: bold; }
  .css-out { padding: 10px; background: rgba(0,0,0,0.5); border-radius: 6px; font-family: monospace; font-size: 11px; color: #f59e0b; word-break: break-all; }
  label { font-size: 10px; color: #64748b; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 6px; }
</style></head><body>
<h2>Easing Curve</h2>
<canvas id="graph" width="680" height="400"></canvas>
<label>Preset</label>
<div class="presets" id="presets"></div>
<label>CSS Output</label>
<div class="css-out" id="cssOut"></div>
<script>
  const PRESETS = ${JSON.stringify(Object.fromEntries(Object.entries(EASING_PRESETS)))};
  let current = '${currentEasing}';

  function cubicBezier(t, p1, p2) {
    const cx = 3 * p1, bx = 3 * (p2 - p1) - cx, ax = 1 - cx - bx;
    return ((ax * t + bx) * t + cx) * t;
  }

  function drawGraph(key) {
    const canvas = document.getElementById('graph');
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const p = PRESETS[key].points;
    const pad = 30, gw = w - pad*2, gh = h - pad*2;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = '#1a1a2e'; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      let x = pad + (gw/4)*i, y = pad + (gh/4)*i;
      ctx.beginPath(); ctx.moveTo(x, pad); ctx.lineTo(x, pad+gh); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(pad+gw, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.setLineDash([4,4]);
    ctx.beginPath(); ctx.moveTo(pad, pad+gh); ctx.lineTo(pad+gw, pad); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(pad, pad+gh);
    for (let i = 1; i <= 80; i++) {
      const t = i/80;
      const px = cubicBezier(t, p[0], p[2]);
      const py = cubicBezier(t, p[1], p[3]);
      ctx.lineTo(pad + px*gw, pad + (1-py)*gh);
    }
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    const cp1x = pad+p[0]*gw, cp1y = pad+(1-p[1])*gh, cp2x = pad+p[2]*gw, cp2y = pad+(1-p[3])*gh;
    ctx.strokeStyle = 'rgba(245,158,11,0.4)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(pad,pad+gh); ctx.lineTo(cp1x,cp1y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pad+gw,pad); ctx.lineTo(cp2x,cp2y); ctx.stroke();
    ctx.beginPath(); ctx.arc(cp1x,cp1y,5,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cp2x,cp2y,5,0,Math.PI*2); ctx.fill();
  }

  function getCSS(key) {
    const p = PRESETS[key].points;
    if (key === 'linear') return 'linear';
    return 'cubic-bezier('+p.join(',')+')';
  }

  function renderPresets() {
    const container = document.getElementById('presets');
    container.innerHTML = '';
    Object.entries(PRESETS).forEach(([key, {label}]) => {
      const btn = document.createElement('button');
      btn.textContent = label;
      if (key === current) btn.className = 'active';
      btn.onclick = () => { current = key; drawGraph(key); renderPresets(); updateCSS();
        window.opener.postMessage({ type: 'easingChange', easing: key }, '*');
      };
      container.appendChild(btn);
    });
  }

  function updateCSS() { document.getElementById('cssOut').textContent = getCSS(current); }

  drawGraph(current); renderPresets(); updateCSS();
</script></body></html>`;

    popup.document.open();
    popup.document.write(htmlContent);
    popup.document.close();
  };

  // Listen for messages from popup
  useEffect(() => {
    const handler = (e) => {
      if (e.data?.type === 'easingChange' && selectedId && selectedKfTime) {
        updateKeyframeEasing(selectedId, selectedKfTime.time, selectedKfTime.channel, e.data.easing);
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [selectedId, selectedKfTime, updateKeyframeEasing]);

  return (
    <div className="glass-panel" style={{ height: '30%', minHeight: '250px', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', zIndex: 10 }}>
      {/* Header */}
      <div style={{ padding: '8px 15px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={16} />
            <span className="text-sm font-bold">Animation Timeline</span>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--text-main)', cursor: 'pointer' }}>
            <input type="checkbox" checked={autoKeyframe} onChange={e => setAutoKeyframe(e.target.checked)} />
            Auto Keyframe
          </label>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {selectedKfTime && (
            <button 
              className="btn" 
              style={{ fontSize: '11px', padding: '4px 10px' }}
              onClick={openEasingWindow}
              title="Open Easing Graph in separate window"
            >
              📈 Easing
            </button>
          )}
          <button className="btn" onClick={() => setIsPlaying(!isPlaying)}>
            {isPlaying ? <Square size={14}/> : <Play size={14} />} {isPlaying ? 'Stop' : 'Play'}
          </button>
          <button className="btn" onClick={handleAddKeyframe} disabled={!selectedObj}>
            <Plus size={14} /> Add Keyframe
          </button>
          {selectedKfTime && (
            <button className="btn" style={{ color: '#ef4444' }} onClick={() => { removeKeyframe(selectedId, selectedKfTime.time, selectedKfTime.channel); setSelectedKfTime(null); }}>
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Timeline Scrubber */}
      <div style={{ padding: '10px 15px 5px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-muted)' }}>
          <span>0s</span><span>2.5s</span><span>5s</span><span>7.5s</span><span>10s</span>
        </div>
        <input
          type="range" min="0" max="10" step="0.05"
          value={currentTime}
          onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
          style={{ width: '100%', cursor: 'pointer', margin: '5px 0' }}
        />
        <label style={{ fontSize: '12px', color: 'var(--accent)', fontWeight: 'bold' }}>{currentTime.toFixed(2)}s</label>
      </div>

      {/* Tracks */}
      <div style={{ flex: 1, overflowY: 'auto', background: 'rgba(0,0,0,0.2)', borderTop: '1px solid var(--border-color)' }}>
        {selectedId && selectedObj ? (
          CHANNELS.map(c => renderTrack(c))
        ) : (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-muted)', fontSize: '12px' }}>
            Select any element to view its animation tracks
          </div>
        )}
      </div>
    </div>
  );
};

export default Timeline;
