import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  GRID, CANVAS_W, CANVAS_H, WALL_THICKNESS, MIN_ROOM_SIZE,
  TOOL_SELECT, TOOL_DRAW, TOOL_MEASURE, TOOL_WALL, TOOL_ERASE,
  ELEMENT_DEFS,
} from '../constants.js';
import {
  uid, snapToGrid, pxToFeetStr, dist, midpoint, angle,
  getSvgPoint, getSvgPointSnapped,
} from '../utils.js';
import RoomSymbol from './RoomSymbol.jsx';

const HANDLE_SIZE = 8;
const RESIZE_HANDLES = ['nw','n','ne','e','se','s','sw','w'];

function getResizeHandlePos(el, handle) {
  const { x, y, w, h } = el;
  const cx = x + w / 2, cy = y + h / 2;
  const map = {
    nw: [x, y], n: [cx, y], ne: [x + w, y],
    e: [x + w, cy], se: [x + w, y + h],
    s: [cx, y + h], sw: [x, y + h], w: [x, cy],
  };
  return map[handle];
}

function MeasurementArrow({ x1, y1, x2, y2, id, onDelete }) {
  const len = dist(x1, y1, x2, y2);
  const label = pxToFeetStr(len);
  const mid = midpoint(x1, y1, x2, y2);
  const ang = angle(x1, y1, x2, y2);

  // Perpendicular offset for label
  const perpAng = ang - 90;
  const perpRad = perpAng * (Math.PI / 180);
  const offset = 18;
  const lx = mid.x + Math.cos(perpRad) * offset;
  const ly = mid.y + Math.sin(perpRad) * offset;

  const arrowLen = 8;
  const rad = Math.atan2(y2 - y1, x2 - x1);
  const a1x = x1 + Math.cos(rad + 0.4) * arrowLen;
  const a1y = y1 + Math.sin(rad + 0.4) * arrowLen;
  const a2x = x1 + Math.cos(rad - 0.4) * arrowLen;
  const a2y = y1 + Math.sin(rad - 0.4) * arrowLen;
  const b1x = x2 + Math.cos(rad + Math.PI + 0.4) * arrowLen;
  const b1y = y2 + Math.sin(rad + Math.PI + 0.4) * arrowLen;
  const b2x = x2 + Math.cos(rad + Math.PI - 0.4) * arrowLen;
  const b2y = y2 + Math.sin(rad + Math.PI - 0.4) * arrowLen;

  return (
    <g className="measurement-group" onClick={onDelete ? () => onDelete(id) : undefined} style={{ cursor: onDelete ? 'pointer' : 'default' }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffd700" strokeWidth="1.5" strokeDasharray="6,3" />
      <polyline points={`${a1x},${a1y} ${x1},${y1} ${a2x},${a2y}`} fill="none" stroke="#ffd700" strokeWidth="1.5" />
      <polyline points={`${b1x},${b1y} ${x2},${y2} ${b2x},${b2y}`} fill="none" stroke="#ffd700" strokeWidth="1.5" />
      <rect x={lx - 22} y={ly - 9} width={44} height={18} rx={3} fill="#1a2744" stroke="#ffd700" strokeWidth="0.8" />
      <text x={lx} y={ly + 4} textAnchor="middle" fill="#ffd700" fontSize="11" fontFamily="Inter, monospace" fontWeight="600">
        {label}
      </text>
    </g>
  );
}

function WallLine({ wall, onDelete, mode }) {
  const { x1, y1, x2, y2, id } = wall;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const perpX = Math.sin(ang) * WALL_THICKNESS / 2;
  const perpY = -Math.cos(ang) * WALL_THICKNESS / 2;
  const pts = [
    [x1 + perpX, y1 + perpY],
    [x2 + perpX, y2 + perpY],
    [x2 - perpX, y2 - perpY],
    [x1 - perpX, y1 - perpY],
  ].map(p => p.join(',')).join(' ');

  return (
    <polygon
      points={pts}
      fill="#e2e8f0"
      stroke="#cbd5e0"
      strokeWidth="0.5"
      onClick={mode === TOOL_ERASE ? () => onDelete(id) : undefined}
      style={{ cursor: mode === TOOL_ERASE ? 'pointer' : 'default' }}
    />
  );
}

export default function Canvas({
  mode,
  elements,
  walls,
  measurements,
  selectedId,
  onAddElement,
  onUpdateElement,
  onDeleteElement,
  onSelectElement,
  onAddWall,
  onDeleteWall,
  onAddMeasurement,
  onDeleteMeasurement,
  pendingType,
  setPendingType,
}) {
  const svgRef = useRef(null);
  const [pan, setPan] = useState({ x: 60, y: 60 });
  const [zoom, setZoom] = useState(0.75);
  const [interaction, setInteraction] = useState(null);
  const [spaceHeld, setSpaceHeld] = useState(false);

  // Interaction states:
  // { type: 'drag-element', id, startElX, startElY, startMouseX, startMouseY }
  // { type: 'resize-element', id, handle, origEl, startMouseX, startMouseY }
  // { type: 'draw-room', startX, startY, currentX, currentY, elementType }
  // { type: 'measure', x1, y1, x2, y2 }
  // { type: 'wall', x1, y1, x2, y2 }
  // { type: 'pan', startMouseX, startMouseY, startPanX, startPanY }

  const getCanvasPoint = useCallback((e, snap = false) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    return snap
      ? getSvgPointSnapped(e, svgRef, pan, zoom)
      : getSvgPoint(e, svgRef, pan, zoom);
  }, [pan, zoom]);

  // Handle key events for space (pan) and delete
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space') { e.preventDefault(); setSpaceHeld(true); }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        onDeleteElement(selectedId);
      }
    };
    const onKeyUp = (e) => {
      if (e.code === 'Space') setSpaceHeld(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [selectedId, onDeleteElement]);

  // Zoom on scroll
  const onWheel = useCallback((e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    const rect = svgRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    setZoom(z => {
      const nz = Math.max(0.2, Math.min(3, z * factor));
      setPan(p => ({
        x: mx - (mx - p.x) * (nz / z),
        y: my - (my - p.y) * (nz / z),
      }));
      return nz;
    });
  }, []);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [onWheel]);

  // Handle drop from element panel
  const onDrop = useCallback((e) => {
    e.preventDefault();
    const typeKey = e.dataTransfer.getData('elementType');
    if (!typeKey || !ELEMENT_DEFS[typeKey]) return;
    const def = ELEMENT_DEFS[typeKey];
    const pt = getCanvasPoint(e, true);
    onAddElement({
      id: uid(),
      type: typeKey,
      label: def.label,
      x: pt.x - def.defaultW / 2,
      y: pt.y - def.defaultH / 2,
      w: def.defaultW,
      h: def.defaultH,
    });
  }, [getCanvasPoint, onAddElement]);

  const onDragOver = (e) => e.preventDefault();

  // ---- Mouse handlers ----
  const onSvgMouseDown = useCallback((e) => {
    if (e.button === 1 || spaceHeld || e.button === 2) {
      setInteraction({
        type: 'pan',
        startMouseX: e.clientX,
        startMouseY: e.clientY,
        startPanX: pan.x,
        startPanY: pan.y,
      });
      return;
    }

    const pt = getCanvasPoint(e, true);

    if (mode === TOOL_DRAW) {
      const typeKey = pendingType || 'bedroom';
      setInteraction({ type: 'draw-room', x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y, elementType: typeKey });
      return;
    }
    if (mode === TOOL_MEASURE) {
      setInteraction({ type: 'measure', x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
      return;
    }
    if (mode === TOOL_WALL) {
      setInteraction({ type: 'wall', x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
      return;
    }
    if (mode === TOOL_SELECT) {
      onSelectElement(null);
    }
  }, [mode, pan, zoom, spaceHeld, pendingType, getCanvasPoint, onSelectElement]);

  const onSvgMouseMove = useCallback((e) => {
    if (!interaction) return;
    const pt = getCanvasPoint(e, true);
    const ptRaw = getCanvasPoint(e, false);

    if (interaction.type === 'pan') {
      setPan({
        x: interaction.startPanX + (e.clientX - interaction.startMouseX),
        y: interaction.startPanY + (e.clientY - interaction.startMouseY),
      });
      return;
    }
    if (interaction.type === 'drag-element') {
      const dx = ptRaw.x - interaction.startMouseX;
      const dy = ptRaw.y - interaction.startMouseY;
      const nx = snapToGrid(interaction.startElX + dx);
      const ny = snapToGrid(interaction.startElY + dy);
      onUpdateElement(interaction.id, { x: nx, y: ny });
      return;
    }
    if (interaction.type === 'resize-element') {
      const { handle, origEl } = interaction;
      let { x, y, w, h } = origEl;
      const dx = pt.x - interaction.startMouseX;
      const dy = pt.y - interaction.startMouseY;
      if (handle.includes('e')) { w = Math.max(MIN_ROOM_SIZE, origEl.w + dx); }
      if (handle.includes('s')) { h = Math.max(MIN_ROOM_SIZE, origEl.h + dy); }
      if (handle.includes('w')) {
        const nw = Math.max(MIN_ROOM_SIZE, origEl.w - dx);
        x = origEl.x + origEl.w - nw;
        w = nw;
      }
      if (handle.includes('n')) {
        const nh = Math.max(MIN_ROOM_SIZE, origEl.h - dy);
        y = origEl.y + origEl.h - nh;
        h = nh;
      }
      onUpdateElement(interaction.id, { x, y, w, h });
      return;
    }
    if (interaction.type === 'draw-room' || interaction.type === 'measure' || interaction.type === 'wall') {
      setInteraction(prev => ({ ...prev, x2: pt.x, y2: pt.y }));
    }
  }, [interaction, getCanvasPoint, onUpdateElement]);

  const onSvgMouseUp = useCallback((e) => {
    if (!interaction) return;
    const pt = getCanvasPoint(e, true);

    if (interaction.type === 'draw-room') {
      const x = Math.min(interaction.x1, pt.x);
      const y = Math.min(interaction.y1, pt.y);
      const w = Math.abs(pt.x - interaction.x1);
      const h = Math.abs(pt.y - interaction.y1);
      if (w >= MIN_ROOM_SIZE && h >= MIN_ROOM_SIZE) {
        const typeKey = interaction.elementType;
        const def = ELEMENT_DEFS[typeKey];
        onAddElement({ id: uid(), type: typeKey, label: def.label, x, y, w, h });
      }
    }
    if (interaction.type === 'measure') {
      const d = dist(interaction.x1, interaction.y1, pt.x, pt.y);
      if (d > GRID) {
        onAddMeasurement({ id: uid(), x1: interaction.x1, y1: interaction.y1, x2: pt.x, y2: pt.y });
      }
    }
    if (interaction.type === 'wall') {
      const d = dist(interaction.x1, interaction.y1, pt.x, pt.y);
      if (d > GRID) {
        onAddWall({ id: uid(), x1: interaction.x1, y1: interaction.y1, x2: pt.x, y2: pt.y });
      }
    }
    setInteraction(null);
  }, [interaction, getCanvasPoint, onAddElement, onAddMeasurement, onAddWall]);

  const onElementMouseDown = useCallback((e, el) => {
    e.stopPropagation();
    if (mode === TOOL_ERASE) {
      onDeleteElement(el.id);
      return;
    }
    if (mode !== TOOL_SELECT) return;
    onSelectElement(el.id);
    const ptRaw = getCanvasPoint(e, false);
    setInteraction({
      type: 'drag-element',
      id: el.id,
      startElX: el.x,
      startElY: el.y,
      startMouseX: ptRaw.x,
      startMouseY: ptRaw.y,
    });
  }, [mode, getCanvasPoint, onSelectElement, onDeleteElement]);

  const onResizeHandleMouseDown = useCallback((e, el, handle) => {
    e.stopPropagation();
    const pt = getCanvasPoint(e, true);
    setInteraction({
      type: 'resize-element',
      id: el.id,
      handle,
      origEl: { ...el },
      startMouseX: pt.x,
      startMouseY: pt.y,
    });
  }, [getCanvasPoint]);

  // Cursor style
  let cursor = 'default';
  if (spaceHeld || (interaction && interaction.type === 'pan')) cursor = 'grabbing';
  else if (mode === TOOL_SELECT) cursor = interaction?.type === 'drag-element' ? 'grabbing' : 'default';
  else if (mode === TOOL_DRAW) cursor = 'crosshair';
  else if (mode === TOOL_MEASURE) cursor = 'crosshair';
  else if (mode === TOOL_WALL) cursor = 'crosshair';
  else if (mode === TOOL_ERASE) cursor = 'pointer';

  // Preview shape during drawing
  let preview = null;
  if (interaction) {
    if (interaction.type === 'draw-room') {
      const x = Math.min(interaction.x1, interaction.x2);
      const y = Math.min(interaction.y1, interaction.y2);
      const w = Math.abs(interaction.x2 - interaction.x1);
      const h = Math.abs(interaction.y2 - interaction.y1);
      const def = ELEMENT_DEFS[interaction.elementType] || ELEMENT_DEFS.bedroom;
      preview = (
        <rect x={x} y={y} width={w} height={h}
          fill={def.fill} stroke={def.stroke} strokeWidth="2" strokeDasharray="8,4"
          style={{ pointerEvents: 'none' }} />
      );
    }
    if (interaction.type === 'measure') {
      preview = (
        <MeasurementArrow
          x1={interaction.x1} y1={interaction.y1}
          x2={interaction.x2} y2={interaction.y2}
          id="preview" />
      );
    }
    if (interaction.type === 'wall') {
      const { x1, y1, x2, y2 } = interaction;
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const perpX = Math.sin(ang) * WALL_THICKNESS / 2;
      const perpY = -Math.cos(ang) * WALL_THICKNESS / 2;
      const pts = [[x1+perpX,y1+perpY],[x2+perpX,y2+perpY],[x2-perpX,y2-perpY],[x1-perpX,y1-perpY]]
        .map(p => p.join(',')).join(' ');
      preview = (
        <polygon points={pts} fill="#e2e8f0" stroke="#cbd5e0" strokeWidth="0.5" strokeDasharray="6,3"
          style={{ pointerEvents: 'none' }} />
      );
    }
  }

  return (
    <svg
      ref={svgRef}
      className="blueprint-canvas"
      style={{ cursor, background: '#0d1b2e' }}
      onMouseDown={onSvgMouseDown}
      onMouseMove={onSvgMouseMove}
      onMouseUp={onSvgMouseUp}
      onMouseLeave={onSvgMouseUp}
      onDrop={onDrop}
      onDragOver={onDragOver}
    >
      <defs>
        {/* Minor grid: 1 foot */}
        <pattern id="minor-grid" width={GRID * zoom} height={GRID * zoom} patternUnits="userSpaceOnUse"
          x={pan.x % (GRID * zoom)} y={pan.y % (GRID * zoom)}>
          <path d={`M ${GRID * zoom} 0 L 0 0 0 ${GRID * zoom}`}
            fill="none" stroke="rgba(100,160,255,0.12)" strokeWidth="0.5" />
        </pattern>
        {/* Major grid: 5 feet */}
        <pattern id="major-grid" width={GRID * 5 * zoom} height={GRID * 5 * zoom} patternUnits="userSpaceOnUse"
          x={pan.x % (GRID * 5 * zoom)} y={pan.y % (GRID * 5 * zoom)}>
          <rect width={GRID * 5 * zoom} height={GRID * 5 * zoom} fill="url(#minor-grid)" />
          <path d={`M ${GRID * 5 * zoom} 0 L 0 0 0 ${GRID * 5 * zoom}`}
            fill="none" stroke="rgba(100,160,255,0.28)" strokeWidth="1" />
        </pattern>
        {/* Hatch pattern for closets/storage */}
        <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform={`scale(${zoom})`}>
          <path d="M-1,1 l2,-2 M0,8 l8,-8 M7,9 l2,-2" stroke="rgba(236,201,75,0.3)" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Background */}
      <rect width="100%" height="100%" fill="#0d1b2e" />
      <rect width="100%" height="100%" fill="url(#major-grid)" />

      {/* Canvas content group */}
      <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>

        {/* Canvas border */}
        <rect x={0} y={0} width={CANVAS_W} height={CANVAS_H}
          fill="none" stroke="rgba(100,160,255,0.3)" strokeWidth={1/zoom} strokeDasharray={`${8/zoom},${4/zoom}`} />

        {/* Compass rose */}
        <CompassRose x={CANVAS_W - 80} y={80} />

        {/* Walls */}
        {walls.map(w => (
          <WallLine key={w.id} wall={w} onDelete={onDeleteWall} mode={mode} />
        ))}

        {/* Elements */}
        {elements.map(el => {
          const def = ELEMENT_DEFS[el.type] || ELEMENT_DEFS.bedroom;
          const isSelected = el.id === selectedId;
          return (
            <g
              key={el.id}
              onMouseDown={(e) => onElementMouseDown(e, el)}
              style={{ cursor: mode === TOOL_SELECT ? 'move' : mode === TOOL_ERASE ? 'pointer' : 'default' }}
            >
              {/* Room fill */}
              <rect
                x={el.x} y={el.y} width={el.w} height={el.h}
                fill={def.fill}
                stroke={isSelected ? '#ffffff' : def.stroke}
                strokeWidth={isSelected ? 2.5 / zoom : 1.5 / zoom}
              />
              {/* Room symbol */}
              <RoomSymbol el={el} def={def} />
              {/* Label */}
              <text
                x={el.x + el.w / 2}
                y={el.y + el.h / 2 + (el.h > 60 ? 16 : 6)}
                textAnchor="middle"
                fill={def.textColor}
                fontSize={Math.max(9, Math.min(14, el.w / 10)) / zoom * zoom}
                fontFamily="Inter, sans-serif"
                fontWeight="500"
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                {el.label}
              </text>
              {/* Dimension labels */}
              {isSelected && (
                <>
                  <text x={el.x + el.w / 2} y={el.y - 6 / zoom} textAnchor="middle"
                    fill="#ffd700" fontSize={10 / zoom} fontFamily="Inter, monospace">
                    {pxToFeetStr(el.w)}
                  </text>
                  <text x={el.x + el.w + 6 / zoom} y={el.y + el.h / 2}
                    textAnchor="start" dominantBaseline="middle"
                    fill="#ffd700" fontSize={10 / zoom} fontFamily="Inter, monospace">
                    {pxToFeetStr(el.h)}
                  </text>
                </>
              )}
              {/* Selection highlight */}
              {isSelected && (
                <rect
                  x={el.x - 3 / zoom} y={el.y - 3 / zoom}
                  width={el.w + 6 / zoom} height={el.h + 6 / zoom}
                  fill="none" stroke="#ffffff" strokeWidth={1.5 / zoom}
                  strokeDasharray={`${6 / zoom},${3 / zoom}`}
                  style={{ pointerEvents: 'none' }}
                />
              )}
              {/* Resize handles */}
              {isSelected && mode === TOOL_SELECT && RESIZE_HANDLES.map(handle => {
                const [hx, hy] = getResizeHandlePos(el, handle);
                const hs = HANDLE_SIZE / zoom;
                return (
                  <rect
                    key={handle}
                    x={hx - hs / 2} y={hy - hs / 2}
                    width={hs} height={hs}
                    fill="#0d1b2e" stroke="#ffffff" strokeWidth={1.5 / zoom}
                    rx={2 / zoom}
                    style={{ cursor: `${handle}-resize` }}
                    onMouseDown={(e) => onResizeHandleMouseDown(e, el, handle)}
                  />
                );
              })}
            </g>
          );
        })}

        {/* Measurements */}
        {measurements.map(m => (
          <MeasurementArrow
            key={m.id} id={m.id}
            x1={m.x1} y1={m.y1} x2={m.x2} y2={m.y2}
            onDelete={mode === TOOL_ERASE ? onDeleteMeasurement : null}
          />
        ))}

        {/* Drawing preview */}
        {preview}

        {/* Scale bar */}
        <ScaleBar zoom={zoom} />

      </g>
    </svg>
  );
}

function CompassRose({ x, y }) {
  return (
    <g transform={`translate(${x},${y})`} style={{ pointerEvents: 'none' }}>
      <circle r={30} fill="rgba(13,27,46,0.8)" stroke="rgba(100,160,255,0.4)" strokeWidth={1} />
      <text y={-16} textAnchor="middle" fill="#bee3f8" fontSize={14} fontWeight="700" fontFamily="Inter">N</text>
      <polygon points="0,-22 -5,-5 0,-10 5,-5" fill="#bee3f8" opacity={0.9} />
      <polygon points="0,22 -5,5 0,10 5,5" fill="rgba(100,160,255,0.4)" />
      <line x1={0} y1={-22} x2={0} y2={22} stroke="rgba(100,160,255,0.3)" strokeWidth={0.5} />
      <line x1={-22} y1={0} x2={22} y2={0} stroke="rgba(100,160,255,0.3)" strokeWidth={0.5} />
    </g>
  );
}

function ScaleBar({ zoom }) {
  const feetWidth = 10;
  const barW = feetWidth * GRID;
  return (
    <g transform={`translate(40,${CANVAS_H - 60})`} style={{ pointerEvents: 'none' }}>
      <rect x={0} y={0} width={barW} height={10} fill="#bee3f8" opacity={0.8} />
      <rect x={barW / 2} y={0} width={barW / 2} height={10} fill="rgba(13,27,46,0.8)" stroke="#bee3f8" strokeWidth={1} />
      <rect x={0} y={0} width={barW} height={10} fill="none" stroke="#bee3f8" strokeWidth={1} />
      {[0, barW / 2, barW].map((tx, i) => (
        <line key={i} x1={tx} y1={0} x2={tx} y2={-4} stroke="#bee3f8" strokeWidth={1} />
      ))}
      <text x={0} y={-8} textAnchor="middle" fill="#bee3f8" fontSize={9} fontFamily="Inter, monospace">0'</text>
      <text x={barW / 2} y={-8} textAnchor="middle" fill="#bee3f8" fontSize={9} fontFamily="Inter, monospace">5'</text>
      <text x={barW} y={-8} textAnchor="middle" fill="#bee3f8" fontSize={9} fontFamily="Inter, monospace">10'</text>
      <text x={barW / 2} y={24} textAnchor="middle" fill="rgba(190,227,248,0.6)" fontSize={8} fontFamily="Inter">Scale: 1 square = 1 foot</text>
    </g>
  );
}
