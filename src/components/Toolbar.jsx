import React from 'react';
import {
  TOOL_SELECT, TOOL_DRAW, TOOL_MEASURE, TOOL_WALL, TOOL_ERASE,
  ELEMENT_DEFS,
} from '../constants.js';

const TOOLS = [
  {
    id: TOOL_SELECT,
    label: 'Select',
    shortcut: 'V',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M5 3l14 9-7 2-2 7L5 3z" />
      </svg>
    ),
    tip: 'Click to select, drag to move, handles to resize',
  },
  {
    id: TOOL_DRAW,
    label: 'Draw Room',
    shortcut: 'D',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="9" y1="3" x2="9" y2="21" />
      </svg>
    ),
    tip: 'Click & drag on canvas to draw a room rectangle',
  },
  {
    id: TOOL_WALL,
    label: 'Draw Wall',
    shortcut: 'W',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="4" y1="12" x2="20" y2="12" />
        <rect x="4" y="10" width="16" height="4" />
      </svg>
    ),
    tip: 'Click & drag to draw wall segments',
  },
  {
    id: TOOL_MEASURE,
    label: 'Measure',
    shortcut: 'M',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="3" y1="12" x2="21" y2="12" />
        <line x1="3" y1="8" x2="3" y2="16" />
        <line x1="21" y1="8" x2="21" y2="16" />
        <line x1="12" y1="8" x2="12" y2="16" />
      </svg>
    ),
    tip: 'Click & drag to add dimension annotations',
  },
  {
    id: TOOL_ERASE,
    label: 'Erase',
    shortcut: 'E',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M20 20H7L3 16l10-10 7 7-3 3" />
        <line x1="6" y1="14" x2="10" y2="18" />
      </svg>
    ),
    tip: 'Click any element, wall, or measurement to delete it',
  },
];

export default function Toolbar({
  mode, setMode,
  onPrint, onClear, onUndo,
  projectName, setProjectName,
  pendingType,
}) {
  const drawTypeDef = ELEMENT_DEFS[pendingType];

  return (
    <header className="toolbar">
      {/* Logo */}
      <div className="toolbar-logo">
        <svg viewBox="0 0 32 32" width="28" height="28">
          <rect width="32" height="32" rx="6" fill="#4a9eff" />
          <rect x="4" y="4" width="24" height="24" rx="2" fill="none" stroke="white" strokeWidth="1.5" />
          <line x1="4" y1="12" x2="28" y2="12" stroke="white" strokeWidth="1" />
          <line x1="12" y1="4" x2="12" y2="28" stroke="white" strokeWidth="1" />
          <line x1="4" y1="20" x2="28" y2="20" stroke="white" strokeWidth="1" />
          <line x1="20" y1="4" x2="20" y2="28" stroke="white" strokeWidth="1" />
        </svg>
        <div className="logo-text">
          <span className="logo-main">Blueprint</span>
          <span className="logo-sub">Dream Home Designer</span>
        </div>
      </div>

      {/* Project name */}
      <input
        className="project-name-input"
        value={projectName}
        onChange={e => setProjectName(e.target.value)}
        placeholder="My Dream Home"
      />

      {/* Tool buttons */}
      <div className="tool-group">
        {TOOLS.map(tool => (
          <button
            key={tool.id}
            className={`tool-btn ${mode === tool.id ? 'active' : ''}`}
            onClick={() => setMode(tool.id)}
            title={`${tool.label} (${tool.shortcut}) — ${tool.tip}`}
          >
            <span className="tool-icon">{tool.icon}</span>
            <span className="tool-label">{tool.label}</span>
            {mode === tool.id && tool.id === TOOL_DRAW && drawTypeDef && (
              <span className="tool-badge" style={{ background: drawTypeDef.stroke }}>
                {drawTypeDef.label}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Actions */}
      <div className="action-group">
        <button className="action-btn undo-btn" onClick={onUndo} title="Undo last action (Ctrl+Z)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M3 7v6h6" />
            <path d="M3 13A9 9 0 1 0 6 6l-3 1" />
          </svg>
          Undo
        </button>
        <button className="action-btn clear-btn" onClick={onClear} title="Clear canvas">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
          Clear
        </button>
        <button className="action-btn print-btn" onClick={onPrint} title="Print blueprint">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 9V2h12v7" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          Print Blueprint
        </button>
      </div>
    </header>
  );
}
