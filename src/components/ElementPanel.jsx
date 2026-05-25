import React, { useState } from 'react';
import { ELEMENT_DEFS, CATEGORIES } from '../constants.js';

export default function ElementPanel({ pendingType, setPendingType, mode }) {
  const [openCat, setOpenCat] = useState('Rooms');

  const onDragStart = (e, typeKey) => {
    e.dataTransfer.setData('elementType', typeKey);
    e.dataTransfer.effectAllowed = 'copy';
    setPendingType(typeKey);
  };

  return (
    <aside className="element-panel">
      <div className="panel-header">
        <span className="panel-title">Elements</span>
        <span className="panel-hint">Drag to canvas</span>
      </div>
      {CATEGORIES.map(cat => {
        const items = Object.entries(ELEMENT_DEFS).filter(([, def]) => def.category === cat);
        const isOpen = openCat === cat;
        return (
          <div key={cat} className="category">
            <button
              className={`category-header ${isOpen ? 'open' : ''}`}
              onClick={() => setOpenCat(isOpen ? null : cat)}
            >
              <span className="cat-icon">{catIcon(cat)}</span>
              <span>{cat}</span>
              <span className="cat-arrow">{isOpen ? '▾' : '▸'}</span>
            </button>
            {isOpen && (
              <div className="category-items">
                {items.map(([typeKey, def]) => (
                  <div
                    key={typeKey}
                    className={`element-item ${pendingType === typeKey ? 'selected' : ''}`}
                    draggable
                    onDragStart={(e) => onDragStart(e, typeKey)}
                    onClick={() => setPendingType(typeKey)}
                    title={`Drag to place or click to select, then use Draw tool`}
                  >
                    <span className="el-color" style={{ background: def.stroke }} />
                    <span className="el-label">{def.label}</span>
                    <span className="el-size">
                      {Math.round(def.defaultW / 20)}×{Math.round(def.defaultH / 20)}′
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <div className="panel-footer">
        <div className="tip-card">
          <strong>Tips:</strong>
          <ul>
            <li>Drag elements onto the canvas</li>
            <li>Click element to select in Draw mode</li>
            <li>Scroll to zoom in/out</li>
            <li>Space + drag to pan</li>
            <li>Del key removes selected</li>
          </ul>
        </div>
      </div>
    </aside>
  );
}

function catIcon(cat) {
  switch (cat) {
    case 'Rooms': return '🏠';
    case 'Bathrooms': return '🚿';
    case 'Storage': return '🗄';
    case 'Utilities': return '⚙️';
    default: return '📦';
  }
}
