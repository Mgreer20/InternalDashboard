import React, { useState, useCallback, useEffect, useRef } from 'react';
import Toolbar from './components/Toolbar.jsx';
import ElementPanel from './components/ElementPanel.jsx';
import Canvas from './components/Canvas.jsx';
import PropertiesPanel from './components/PropertiesPanel.jsx';
import { TOOL_SELECT } from './constants.js';

export default function App() {
  const [mode, setMode] = useState(TOOL_SELECT);
  const [elements, setElements] = useState([]);
  const [walls, setWalls] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [pendingType, setPendingType] = useState('bedroom');
  const [projectName, setProjectName] = useState('My Dream Home');
  const [history, setHistory] = useState([]);
  const canvasRef = useRef(null);

  // Save to history before mutations
  const saveHistory = useCallback(() => {
    setHistory(h => [...h.slice(-30), { elements, walls, measurements }]);
  }, [elements, walls, measurements]);

  const onUndo = useCallback(() => {
    setHistory(h => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      setElements(prev.elements);
      setWalls(prev.walls);
      setMeasurements(prev.measurements);
      setSelectedId(null);
      return h.slice(0, -1);
    });
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        onUndo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onUndo]);

  const onAddElement = useCallback((el) => {
    saveHistory();
    setElements(prev => [...prev, el]);
    setSelectedId(el.id);
  }, [saveHistory]);

  const onUpdateElement = useCallback((id, updates) => {
    setElements(prev => prev.map(el => el.id === id ? { ...el, ...updates } : el));
  }, []);

  const onDeleteElement = useCallback((id) => {
    saveHistory();
    setElements(prev => prev.filter(el => el.id !== id));
    setSelectedId(s => s === id ? null : s);
  }, [saveHistory]);

  const onSelectElement = useCallback((id) => {
    setSelectedId(id);
  }, []);

  const onAddWall = useCallback((wall) => {
    saveHistory();
    setWalls(prev => [...prev, wall]);
  }, [saveHistory]);

  const onDeleteWall = useCallback((id) => {
    saveHistory();
    setWalls(prev => prev.filter(w => w.id !== id));
  }, [saveHistory]);

  const onAddMeasurement = useCallback((m) => {
    saveHistory();
    setMeasurements(prev => [...prev, m]);
  }, [saveHistory]);

  const onDeleteMeasurement = useCallback((id) => {
    saveHistory();
    setMeasurements(prev => prev.filter(m => m.id !== id));
  }, [saveHistory]);

  const onClear = useCallback(() => {
    if (elements.length === 0 && walls.length === 0 && measurements.length === 0) return;
    if (!window.confirm('Clear the entire canvas? This cannot be undone.')) return;
    setHistory([]);
    setElements([]);
    setWalls([]);
    setMeasurements([]);
    setSelectedId(null);
  }, [elements, walls, measurements]);

  const onPrint = useCallback(() => {
    const svgEl = document.querySelector('.blueprint-canvas');
    if (!svgEl) return;

    const w = window.open('', '_blank');
    const svgData = svgEl.outerHTML;

    w.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>${projectName} - Blueprint</title>
  <style>
    @page { size: landscape; margin: 0.5in; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #0d1b2e; color: white; font-family: Inter, sans-serif; }
    .print-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-bottom: 1px solid rgba(100,160,255,0.3);
      margin-bottom: 8px;
    }
    .print-title { font-size: 20px; font-weight: 700; color: #bee3f8; }
    .print-meta { font-size: 11px; color: rgba(190,227,248,0.6); }
    .blueprint-canvas { width: 100%; height: calc(100vh - 70px); display: block; }
    @media print {
      .print-header { padding: 8px 12px; }
    }
  </style>
</head>
<body>
  <div class="print-header">
    <div>
      <div class="print-title">${projectName}</div>
      <div class="print-meta">Dream Home Blueprint • Scale: 1 sq = 1 ft • ${new Date().toLocaleDateString()}</div>
    </div>
    <div class="print-meta">Drawn with Blueprint Designer</div>
  </div>
  ${svgData}
  <script>
    window.onload = function() { window.print(); }
  <\/script>
</body>
</html>`);
    w.document.close();
  }, [projectName]);

  return (
    <div className="app">
      <Toolbar
        mode={mode}
        setMode={setMode}
        onPrint={onPrint}
        onClear={onClear}
        onUndo={onUndo}
        projectName={projectName}
        setProjectName={setProjectName}
        pendingType={pendingType}
      />
      <div className="workspace">
        <ElementPanel
          pendingType={pendingType}
          setPendingType={setPendingType}
          mode={mode}
        />
        <main className="canvas-container" ref={canvasRef}>
          <Canvas
            mode={mode}
            elements={elements}
            walls={walls}
            measurements={measurements}
            selectedId={selectedId}
            onAddElement={onAddElement}
            onUpdateElement={onUpdateElement}
            onDeleteElement={onDeleteElement}
            onSelectElement={onSelectElement}
            onAddWall={onAddWall}
            onDeleteWall={onDeleteWall}
            onAddMeasurement={onAddMeasurement}
            onDeleteMeasurement={onDeleteMeasurement}
            pendingType={pendingType}
            setPendingType={setPendingType}
          />
        </main>
        <PropertiesPanel
          selectedId={selectedId}
          elements={elements}
          onUpdateElement={onUpdateElement}
          onDeleteElement={onDeleteElement}
        />
      </div>
    </div>
  );
}
