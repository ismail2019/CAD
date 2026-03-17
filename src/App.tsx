import React, { useState, useEffect } from 'react';
import { Toolbar } from './components/Toolbar';
import { Sidebar } from './components/Sidebar';
import { Canvas } from './components/Canvas';
import { ProjectState, DEFAULT_PROJECT } from './types';

export default function App() {
  const [project, setProject] = useState<ProjectState>(DEFAULT_PROJECT);
  const [tool, setTool] = useState<'sel' | 'pan'>('sel');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 20, y: 20 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [gridOn, setGridOn] = useState(true);
  const [snapOn, setSnapOn] = useState(true);
  const [dimsOn, setDimsOn] = useState(true);

  const [clipboard, setClipboard] = useState<{ type: string, data: any } | null>(null);
  const [history, setHistory] = useState<{ date: string, project: ProjectState }[]>(() => {
    try {
      const saved = localStorage.getItem('plan_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const saveToHistory = () => {
    setHistory(prev => {
      const newEntry = { date: new Date().toLocaleString(), project };
      const newHistory = [newEntry, ...prev].slice(0, 10);
      localStorage.setItem('plan_history', JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const loadFromHistory = (index: number) => {
    if (history[index]) {
      setProject(history[index].project);
      setSelectedId(null);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        if (!selectedId) return;
        const id = selectedId.startsWith('label-') ? selectedId.replace('label-', '') : selectedId;
        
        let item = project.rooms.find(r => r.id === id);
        if (item) { setClipboard({ type: 'room', data: item }); return; }
        
        item = project.walls.find(w => w.id === id) as any;
        if (item) { setClipboard({ type: 'wall', data: item }); return; }
        
        item = project.doors.find(d => d.id === id) as any;
        if (item) { setClipboard({ type: 'door', data: item }); return; }
        
        item = project.windows.find(w => w.id === id) as any;
        if (item) { setClipboard({ type: 'window', data: item }); return; }
        
        item = project.furniture.find(f => f.id === id) as any;
        if (item) { setClipboard({ type: 'furn', data: item }); return; }
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
        if (!clipboard) return;
        const newId = Math.random().toString(36).substr(2, 9);
        const newItem = { ...clipboard.data, id: newId, x: clipboard.data.x + 0.5, y: clipboard.data.y + 0.5 };
        
        setProject(prev => {
          const next = { ...prev };
          if (clipboard.type === 'room') next.rooms = [...next.rooms, newItem];
          if (clipboard.type === 'wall') next.walls = [...(next.walls || []), newItem];
          if (clipboard.type === 'door') next.doors = [...next.doors, newItem];
          if (clipboard.type === 'window') next.windows = [...(next.windows || []), newItem];
          if (clipboard.type === 'furn') next.furniture = [...next.furniture, newItem];
          return next;
        });
        setSelectedId(newId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, project, clipboard]);

  return (
    <div className="flex flex-col h-screen bg-[#f0f0ec] text-slate-900 font-sans overflow-hidden">
      <Toolbar 
        tool={tool} setTool={setTool}
        zoom={zoom} setZoom={setZoom}
        gridOn={gridOn} setGridOn={setGridOn}
        snapOn={snapOn} setSnapOn={setSnapOn}
        dimsOn={dimsOn} setDimsOn={setDimsOn}
        onClear={() => {
          setProject(DEFAULT_PROJECT);
          setSelectedId(null);
        }}
        onSave={saveToHistory}
      />
      <div className="flex flex-1 min-h-0">
        <Canvas 
          project={project} setProject={setProject}
          tool={tool}
          zoom={zoom} setZoom={setZoom}
          pan={pan} setPan={setPan}
          selectedId={selectedId} setSelectedId={setSelectedId}
          gridOn={gridOn} snapOn={snapOn} dimsOn={dimsOn}
        />
        <Sidebar 
          project={project} setProject={setProject}
          selectedId={selectedId} setSelectedId={setSelectedId}
          history={history} loadFromHistory={loadFromHistory}
        />
      </div>
    </div>
  );
}
