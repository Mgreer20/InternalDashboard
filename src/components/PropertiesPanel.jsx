import React from 'react';
import { ELEMENT_DEFS, GRID } from '../constants.js';
import { pxToFeetStr, snapToGrid } from '../utils.js';

export default function PropertiesPanel({ selectedId, elements, onUpdateElement, onDeleteElement }) {
  const el = elements.find(e => e.id === selectedId);

  if (!el) {
    return (
      <aside className="properties-panel">
        <div className="panel-header">
          <span className="panel-title">Properties</span>
        </div>
        <div className="props-empty">
          <svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3">
            <rect x="8" y="8" width="32" height="32" rx="4" />
            <line x1="8" y1="18" x2="40" y2="18" />
            <line x1="18" y1="8" x2="18" y2="40" />
          </svg>
          <p>Select an element<br />to view properties</p>
        </div>
      </aside>
    );
  }

  const def = ELEMENT_DEFS[el.type] || {};
  const wFt = Math.round((el.w / GRID) * 10) / 10;
  const hFt = Math.round((el.h / GRID) * 10) / 10;
  const area = Math.round(wFt * hFt * 10) / 10;

  const setFeet = (field, val) => {
    const px = snapToGrid(parseFloat(val) * GRID);
    if (!isNaN(px) && px > 0) {
      onUpdateElement(el.id, { [field]: px });
    }
  };

  return (
    <aside className="properties-panel">
      <div className="panel-header">
        <span className="panel-title">Properties</span>
      </div>

      <div className="props-content">
        {/* Type badge */}
        <div className="prop-type-badge" style={{ borderColor: def.stroke, background: def.fill }}>
          <span className="prop-type-dot" style={{ background: def.stroke }} />
          <span style={{ color: def.textColor, fontWeight: 600 }}>{def.label || el.label}</span>
        </div>

        {/* Label */}
        <div className="prop-group">
          <label className="prop-label">Label</label>
          <input
            className="prop-input"
            value={el.label}
            onChange={e => onUpdateElement(el.id, { label: e.target.value })}
          />
        </div>

        {/* Dimensions */}
        <div className="prop-group">
          <label className="prop-label">Width</label>
          <div className="prop-input-row">
            <input
              className="prop-input"
              type="number"
              step="0.5"
              min="2"
              value={wFt}
              onChange={e => setFeet('w', e.target.value)}
            />
            <span className="prop-unit">ft</span>
          </div>
        </div>

        <div className="prop-group">
          <label className="prop-label">Height / Depth</label>
          <div className="prop-input-row">
            <input
              className="prop-input"
              type="number"
              step="0.5"
              min="2"
              value={hFt}
              onChange={e => setFeet('h', e.target.value)}
            />
            <span className="prop-unit">ft</span>
          </div>
        </div>

        {/* Area */}
        <div className="prop-stat-row">
          <div className="prop-stat">
            <span className="prop-stat-val">{pxToFeetStr(el.w)}</span>
            <span className="prop-stat-key">Width</span>
          </div>
          <span className="prop-stat-sep">×</span>
          <div className="prop-stat">
            <span className="prop-stat-val">{pxToFeetStr(el.h)}</span>
            <span className="prop-stat-key">Depth</span>
          </div>
        </div>
        <div className="prop-area">
          <span className="prop-area-val">{area}</span>
          <span className="prop-area-unit"> sq ft</span>
        </div>

        {/* Position */}
        <div className="prop-group">
          <label className="prop-label">Position X</label>
          <div className="prop-input-row">
            <input
              className="prop-input"
              type="number"
              step="1"
              value={Math.round(el.x / GRID * 10) / 10}
              onChange={e => {
                const px = snapToGrid(parseFloat(e.target.value) * GRID);
                if (!isNaN(px)) onUpdateElement(el.id, { x: px });
              }}
            />
            <span className="prop-unit">ft</span>
          </div>
        </div>
        <div className="prop-group">
          <label className="prop-label">Position Y</label>
          <div className="prop-input-row">
            <input
              className="prop-input"
              type="number"
              step="1"
              value={Math.round(el.y / GRID * 10) / 10}
              onChange={e => {
                const px = snapToGrid(parseFloat(e.target.value) * GRID);
                if (!isNaN(px)) onUpdateElement(el.id, { y: px });
              }}
            />
            <span className="prop-unit">ft</span>
          </div>
        </div>

        {/* Delete */}
        <button
          className="delete-btn"
          onClick={() => onDeleteElement(el.id)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" width="14" height="14">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
          Delete Element
        </button>
      </div>
    </aside>
  );
}
