import { GRID } from './constants.js';

let _idCounter = 0;
export function uid() {
  return `el_${Date.now()}_${++_idCounter}`;
}

export function snapToGrid(val) {
  return Math.round(val / GRID) * GRID;
}

export function pxToFeet(px) {
  return px / GRID;
}

export function pxToFeetStr(px) {
  const totalInches = Math.round((px / GRID) * 12);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  if (inches === 0) return `${feet}'`;
  return `${feet}' ${inches}"`;
}

export function dist(x1, y1, x2, y2) {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

export function midpoint(x1, y1, x2, y2) {
  return { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
}

export function angle(x1, y1, x2, y2) {
  return Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);
}

// Get SVG-space coordinates from a mouse event, accounting for pan/zoom
export function getSvgPoint(e, svgRef, pan, zoom) {
  const rect = svgRef.current.getBoundingClientRect();
  const rawX = (e.clientX - rect.left - pan.x) / zoom;
  const rawY = (e.clientY - rect.top - pan.y) / zoom;
  return { x: rawX, y: rawY };
}

export function getSvgPointSnapped(e, svgRef, pan, zoom) {
  const { x, y } = getSvgPoint(e, svgRef, pan, zoom);
  return { x: snapToGrid(x), y: snapToGrid(y) };
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}
