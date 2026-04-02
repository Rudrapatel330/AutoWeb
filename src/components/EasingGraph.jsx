import React, { useRef, useEffect } from 'react';

// Cubic bezier presets mapped to control points [x1, y1, x2, y2]
export const EASING_PRESETS = {
  'linear':        { label: 'Linear',          points: [0, 0, 1, 1] },
  'ease-in':       { label: 'Ease In',         points: [0.42, 0, 1, 1] },
  'ease-out':      { label: 'Ease Out',        points: [0, 0, 0.58, 1] },
  'ease-in-out':   { label: 'Ease In Out',     points: [0.42, 0, 0.58, 1] },
  'spring-default':{ label: 'Spring Default',  points: [0.5, 1.5, 0.5, 1] },
  'spring-bouncy': { label: 'Spring Bouncy',   points: [0.68, -0.55, 0.265, 1.55] },
  'spring-snappy': { label: 'Spring Snappy',   points: [0.175, 0.885, 0.32, 1.275] },
  'power-in':      { label: 'Power In',        points: [0.55, 0.055, 0.675, 0.19] },
  'power-out':     { label: 'Power Out',       points: [0.215, 0.61, 0.355, 1] },
  'power-in-out':  { label: 'Power In Out',    points: [0.645, 0.045, 0.355, 1] },
};

export const getCSS = (key) => {
  const p = EASING_PRESETS[key]?.points;
  if (!p || key === 'linear') return 'linear';
  return `cubic-bezier(${p.join(',')})`;
};

// Evaluate a cubic bezier at parameter t for one axis
function cubicBezier(t, p1, p2) {
  const cx = 3 * p1;
  const bx = 3 * (p2 - p1) - cx;
  const ax = 1 - cx - bx;
  return ((ax * t + bx) * t + cx) * t;
}

function cubicBezierDeriv(t, p1, p2) {
  const cx = 3 * p1;
  const bx = 3 * (p2 - p1) - cx;
  const ax = 1 - cx - bx;
  return (3 * ax * t + 2 * bx) * t + cx;
}

// Newton-Raphson: given x (linear progress 0-1), find t parameter, then evaluate y
function solveBezierX(x, x1, x2) {
  let t = x;
  for (let i = 0; i < 8; i++) {
    const err = cubicBezier(t, x1, x2) - x;
    if (Math.abs(err) < 1e-6) return t;
    const d = cubicBezierDeriv(t, x1, x2);
    if (Math.abs(d) < 1e-6) break;
    t -= err / d;
  }
  return t;
}

// Public API: takes linear progress (0-1) and easing key, returns eased progress (0-1)
export function evaluateEasing(linearT, easingKey) {
  const preset = EASING_PRESETS[easingKey];
  if (!preset || easingKey === 'linear') return linearT;
  const [x1, y1, x2, y2] = preset.points;
  const t = solveBezierX(linearT, x1, x2);
  return cubicBezier(t, y1, y2);
}

const EasingGraph = ({ easingKey = 'ease-out', width = 160, height = 120 }) => {
  const canvasRef = useRef(null);
  const preset = EASING_PRESETS[easingKey] || EASING_PRESETS['ease-out'];
  const [x1, y1, x2, y2] = preset.points;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = width * 2; // retina
    const h = height * 2;
    canvas.width = w;
    canvas.height = h;

    const pad = 20;
    const gw = w - pad * 2;
    const gh = h - pad * 2;

    // Clear
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const x = pad + (gw / 4) * i;
      const y = pad + (gh / 4) * i;
      ctx.beginPath(); ctx.moveTo(x, pad); ctx.lineTo(x, pad + gh); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(pad + gw, y); ctx.stroke();
    }

    // Diagonal guide
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad, pad + gh);
    ctx.lineTo(pad + gw, pad);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw bezier curve
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pad, pad + gh);

    const steps = 80;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const px = cubicBezier(t, x1, x2);
      const py = cubicBezier(t, y1, y2);
      ctx.lineTo(pad + px * gw, pad + (1 - py) * gh);
    }
    ctx.stroke();

    // Control point handles
    ctx.fillStyle = '#f59e0b';
    const cp1x = pad + x1 * gw;
    const cp1y = pad + (1 - y1) * gh;
    const cp2x = pad + x2 * gw;
    const cp2y = pad + (1 - y2) * gh;

    // Handle lines
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(pad, pad + gh); ctx.lineTo(cp1x, cp1y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pad + gw, pad); ctx.lineTo(cp2x, cp2y); ctx.stroke();

    // Control dots
    ctx.beginPath(); ctx.arc(cp1x, cp1y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cp2x, cp2y, 5, 0, Math.PI * 2); ctx.fill();

    // Labels
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '16px sans-serif';
    ctx.fillText('0', pad - 2, pad + gh + 16);
    ctx.fillText('1', pad + gw - 4, pad + gh + 16);

  }, [easingKey, x1, y1, x2, y2, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: `${width}px`, height: `${height}px`, borderRadius: '6px', border: '1px solid var(--border-color)' }}
    />
  );
};

export default EasingGraph;
