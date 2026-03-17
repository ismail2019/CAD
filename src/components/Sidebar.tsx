import React, { useState } from 'react';
import { ProjectState } from '../types';
import { AIAnalyzer } from './AIAnalyzer';

interface SidebarProps {
  project: ProjectState;
  setProject: React.Dispatch<React.SetStateAction<ProjectState>>;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  history: { date: string, project: ProjectState }[];
  loadFromHistory: (index: number) => void;
}

const FURNITURE_DEFS = [
  { id: 'desk', label: 'Bureau', w: 1.4, h: 0.7, fill: '#ffffff', stroke: '#475569' },
  { id: 'office_chair', label: 'Chaise de bureau', w: 0.6, h: 0.6, fill: '#334155', stroke: '#1e293b' },
  { id: 'pc', label: 'Ordinateur', w: 0.5, h: 0.2, fill: '#94a3b8', stroke: '#475569' },
  { id: 'cabinet', label: 'Armoire', w: 1.0, h: 0.5, fill: '#f1f5f9', stroke: '#475569' },
  { id: 'placard', label: 'Placard', w: 1.2, h: 0.6, fill: '#f8fafc', stroke: '#475569' },
  { id: 'meeting_table', label: 'Table de réunion', w: 2.4, h: 1.2, fill: '#ffffff', stroke: '#475569' },
  { id: 'toilet', label: 'WC', w: 0.4, h: 0.6, fill: '#ffffff', stroke: '#475569' },
  { id: 'sink', label: 'Lavabo', w: 0.8, h: 0.5, fill: '#ffffff', stroke: '#475569' },
];

export function Sidebar({ project, setProject, selectedId, setSelectedId, history, loadFromHistory }: SidebarProps) {
  const [activeTab, setActiveTab] = useState<'ai' | 'rooms' | 'walls' | 'doors' | 'windows' | 'furn' | 'proj' | 'hist'>('ai');

  const updateRoom = (index: number, field: string, value: any) => {
    setProject(prev => {
      const newRooms = [...prev.rooms];
      newRooms[index] = { ...newRooms[index], [field]: value };
      return { ...prev, rooms: newRooms };
    });
  };

  const addRoom = () => {
    setProject(prev => ({
      ...prev,
      rooms: [...prev.rooms, {
        id: 'r' + Date.now(),
        name: 'Nouvelle Pièce',
        x: 0, y: 0, width: 4, height: 4, color: '#f1f5f9',
        wallTypes: { top: 'masonry', bottom: 'masonry', left: 'masonry', right: 'masonry' }
      }]
    }));
  };

  const deleteRoom = (id: string) => {
    setProject(prev => ({ ...prev, rooms: prev.rooms.filter(r => r.id !== id) }));
    if (selectedId === id) setSelectedId(null);
  };

  const updateWall = (id: string, field: string, value: any) => {
    setProject(prev => ({
      ...prev,
      walls: (prev.walls || []).map(w => w.id === id ? { ...w, [field]: value } : w)
    }));
  };

  const addWall = () => {
    const newWall = {
      id: 'wa' + Date.now(),
      x: 0, y: 0, length: 4, orientation: 'h' as const, rotation: 0, wallType: 'masonry' as const
    };
    setProject(prev => ({ ...prev, walls: [...(prev.walls || []), newWall] }));
    setSelectedId(newWall.id);
  };

  const deleteWall = (id: string) => {
    setProject(prev => ({ ...prev, walls: (prev.walls || []).filter(w => w.id !== id) }));
    if (selectedId === id) setSelectedId(null);
  };

  const updateDoor = (id: string, field: string, value: any) => {
    setProject(prev => ({
      ...prev,
      doors: prev.doors.map(d => d.id === id ? { ...d, [field]: value } : d)
    }));
  };

  const addDoor = () => {
    const newDoor = {
      id: 'd' + Date.now(),
      name: 'Nouvelle Porte',
      x: 2, y: 0, length: 0.9, orientation: 'h' as const, rotation: 0
    };
    setProject(prev => ({ ...prev, doors: [...prev.doors, newDoor] }));
    setSelectedId(newDoor.id);
  };

  const deleteDoor = (id: string) => {
    setProject(prev => ({ ...prev, doors: prev.doors.filter(d => d.id !== id) }));
    if (selectedId === id) setSelectedId(null);
  };

  const updateWindow = (id: string, field: string, value: any) => {
    setProject(prev => ({
      ...prev,
      windows: (prev.windows || []).map(w => w.id === id ? { ...w, [field]: value } : w)
    }));
  };

  const addWindow = () => {
    const newWindow = {
      id: 'w' + Date.now(),
      name: 'Nouvelle Fenêtre',
      x: 2, y: 4, length: 1.2, orientation: 'h' as const, rotation: 0
    };
    setProject(prev => ({ ...prev, windows: [...(prev.windows || []), newWindow] }));
    setSelectedId(newWindow.id);
  };

  const deleteWindow = (id: string) => {
    setProject(prev => ({ ...prev, windows: (prev.windows || []).filter(w => w.id !== id) }));
    if (selectedId === id) setSelectedId(null);
  };

  const addFurniture = (def: any) => {
    const newFurn = {
      id: 'f' + Date.now(),
      type: def.id,
      label: '',
      w: def.w,
      h: def.h,
      fill: def.fill,
      stroke: def.stroke,
      x: project.rooms.length > 0 ? project.rooms[0].width / 2 : 2,
      y: project.rooms.length > 0 ? project.rooms[0].height / 2 : 2,
      rotation: 0
    };
    setProject(prev => ({ ...prev, furniture: [...prev.furniture, newFurn] }));
    setSelectedId(newFurn.id);
  };

  return (
    <div className="w-64 shrink-0 border-l border-slate-200 flex flex-col bg-white">
      <div className="flex border-b border-slate-200 shrink-0 overflow-x-auto">
        <button className={`flex-1 min-w-0 py-2 text-[10px] text-center border-b-2 ${activeTab === 'ai' ? 'text-purple-700 border-purple-600 bg-purple-50' : 'text-slate-400 border-transparent'}`} onClick={() => setActiveTab('ai')}>✨IA</button>
        <button className={`flex-1 min-w-0 py-2 text-[10px] text-center border-b-2 ${activeTab === 'rooms' ? 'text-blue-700 border-blue-600 bg-blue-50' : 'text-slate-400 border-transparent'}`} onClick={() => setActiveTab('rooms')}>Pièces</button>
        <button className={`flex-1 min-w-0 py-2 text-[10px] text-center border-b-2 ${activeTab === 'walls' ? 'text-blue-700 border-blue-600 bg-blue-50' : 'text-slate-400 border-transparent'}`} onClick={() => setActiveTab('walls')}>Murs</button>
        <button className={`flex-1 min-w-0 py-2 text-[10px] text-center border-b-2 ${activeTab === 'doors' ? 'text-blue-700 border-blue-600 bg-blue-50' : 'text-slate-400 border-transparent'}`} onClick={() => setActiveTab('doors')}>Portes</button>
        <button className={`flex-1 min-w-0 py-2 text-[10px] text-center border-b-2 ${activeTab === 'windows' ? 'text-blue-700 border-blue-600 bg-blue-50' : 'text-slate-400 border-transparent'}`} onClick={() => setActiveTab('windows')}>Fenêtres</button>
        <button className={`flex-1 min-w-0 py-2 text-[10px] text-center border-b-2 ${activeTab === 'furn' ? 'text-blue-700 border-blue-600 bg-blue-50' : 'text-slate-400 border-transparent'}`} onClick={() => setActiveTab('furn')}>Mobilier</button>
        <button className={`flex-1 min-w-0 py-2 text-[10px] text-center border-b-2 ${activeTab === 'proj' ? 'text-blue-700 border-blue-600 bg-blue-50' : 'text-slate-400 border-transparent'}`} onClick={() => setActiveTab('proj')}>Projet</button>
        <button className={`flex-1 min-w-0 py-2 text-[10px] text-center border-b-2 ${activeTab === 'hist' ? 'text-indigo-700 border-indigo-600 bg-indigo-50' : 'text-slate-400 border-transparent'}`} onClick={() => setActiveTab('hist')}>Histo</button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {activeTab === 'ai' && <AIAnalyzer setProject={setProject} />}
        
        {activeTab === 'hist' && (
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-700 mb-2 uppercase tracking-wider">Historique (10 max)</h3>
            {history.length === 0 ? (
              <p className="text-xs text-slate-500 italic">Aucun plan sauvegardé.</p>
            ) : (
              history.map((h, i) => (
                <div key={i} className="p-2 border border-slate-200 rounded bg-slate-50 hover:bg-slate-100 cursor-pointer transition-colors" onClick={() => loadFromHistory(i)}>
                  <div className="text-xs font-medium text-slate-800">{h.project.title || 'Plan sans titre'}</div>
                  <div className="text-[10px] text-slate-500 mt-1">{h.date}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{h.project.rooms.length} pièces, {h.project.furniture.length} meubles</div>
                </div>
              ))
            )}
            <p className="text-[10px] text-slate-400 mt-4 leading-tight">
              Cliquez sur le bouton "Sauvegarder" dans la barre d'outils pour ajouter le plan actuel à l'historique.
            </p>
          </div>
        )}
        
        {activeTab === 'rooms' && (
          <div className="space-y-4">
            <button onClick={addRoom} className="w-full py-1.5 text-xs border border-blue-300 bg-blue-50 text-blue-700 rounded hover:bg-blue-100">+ Ajouter une pièce</button>
            {project.rooms.map((r, i) => (
              <div key={r.id} className="mb-3 p-2 border border-slate-200 rounded bg-slate-50">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{r.name}</div>
                  <button onClick={() => deleteRoom(r.id)} className="text-red-500 hover:text-red-700 text-xs">🗑</button>
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-16">X (m)</label>
                  <input type="number" step="0.1" value={r.x} onChange={e => updateRoom(i, 'x', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-16">Y (m)</label>
                  <input type="number" step="0.1" value={r.y} onChange={e => updateRoom(i, 'y', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-16">Larg. (m)</label>
                  <input type="number" step="0.1" value={r.width} onChange={e => updateRoom(i, 'width', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-16">Prof. (m)</label>
                  <input type="number" step="0.1" value={r.height} onChange={e => updateRoom(i, 'height', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-16">Nom</label>
                  <input type="text" value={r.name} onChange={e => updateRoom(i, 'name', e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <label className="text-[11px] text-slate-500 w-16">Couleur</label>
                  <input type="color" value={r.color} onChange={e => updateRoom(i, 'color', e.target.value)} className="w-8 h-6 border border-slate-200 rounded cursor-pointer" />
                </div>
                
                <div className="mt-2 pt-2 border-t border-slate-200">
                  <div className="text-[10px] font-semibold text-slate-500 uppercase mb-2">Murs de la pièce</div>
                  <div className="grid grid-cols-2 gap-2">
                    {['top', 'bottom', 'left', 'right'].map(side => (
                      <div key={side} className="flex flex-col gap-1">
                        <label className="text-[10px] text-slate-500 capitalize">{side === 'top' ? 'Haut' : side === 'bottom' ? 'Bas' : side === 'left' ? 'Gauche' : 'Droite'}</label>
                        <select 
                          value={r.wallTypes?.[side as keyof typeof r.wallTypes] || 'masonry'} 
                          onChange={e => updateRoom(i, 'wallTypes', { ...(r.wallTypes || { top: 'masonry', bottom: 'masonry', left: 'masonry', right: 'masonry' }), [side]: e.target.value })}
                          className="px-1 py-1 text-[10px] border border-slate-200 rounded bg-white"
                        >
                          <option value="masonry">Maçonnerie</option>
                          <option value="aluminum">Aluminium</option>
                          <option value="none">Aucun</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'walls' && (
          <div className="space-y-3">
            <button onClick={addWall} className="w-full py-1.5 text-xs border border-blue-300 bg-blue-50 text-blue-700 rounded hover:bg-blue-100">+ Ajouter un mur</button>
            {(project.walls || []).map(w => (
              <div key={w.id} className={`p-2 border rounded-md cursor-pointer ${selectedId === w.id ? 'border-purple-500 bg-purple-50' : 'border-slate-200'}`} onClick={() => setSelectedId(w.id)}>
                <div className="flex justify-between items-center mb-2">
                  <div className="text-[11px] font-semibold">Mur</div>
                  <button onClick={(e) => { e.stopPropagation(); deleteWall(w.id); }} className="text-red-500 hover:text-red-700 text-xs">🗑</button>
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">X (m)</label>
                  <input type="number" step="0.1" value={w.x} onChange={e => updateWall(w.id, 'x', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">Y (m)</label>
                  <input type="number" step="0.1" value={w.y} onChange={e => updateWall(w.id, 'y', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">Long.</label>
                  <input type="number" step="0.1" value={w.length} onChange={e => updateWall(w.id, 'length', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">Sens</label>
                  <select value={w.orientation} onChange={e => updateWall(w.id, 'orientation', e.target.value)} className="flex-1 px-2 py-1 text-[11px] border border-slate-200 rounded">
                    <option value="h">Horizontal</option>
                    <option value="v">Vertical</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">Type</label>
                  <select value={w.wallType || 'masonry'} onChange={e => updateWall(w.id, 'wallType', e.target.value)} className="flex-1 px-2 py-1 text-[11px] border border-slate-200 rounded">
                    <option value="masonry">Maçonnerie</option>
                    <option value="aluminum">Aluminium</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] text-slate-500 w-12">Rot. (°)</label>
                  <input type="number" step="15" value={w.rotation || 0} onChange={e => updateWall(w.id, 'rotation', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'doors' && (
          <div className="space-y-3">
            <button onClick={addDoor} className="w-full py-1.5 text-xs border border-blue-300 bg-blue-50 text-blue-700 rounded hover:bg-blue-100">+ Ajouter une porte</button>
            {project.doors.map(d => (
              <div key={d.id} className={`p-2 border rounded-md cursor-pointer ${selectedId === d.id ? 'border-purple-500 bg-purple-50' : 'border-slate-200'}`} onClick={() => setSelectedId(d.id)}>
                <div className="flex justify-between items-center mb-2">
                  <div className="text-[11px] font-semibold">{d.name}</div>
                  <button onClick={(e) => { e.stopPropagation(); deleteDoor(d.id); }} className="text-red-500 hover:text-red-700 text-xs">🗑</button>
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">X (m)</label>
                  <input type="number" step="0.1" value={d.x} onChange={e => updateDoor(d.id, 'x', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">Y (m)</label>
                  <input type="number" step="0.1" value={d.y} onChange={e => updateDoor(d.id, 'y', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">Long.</label>
                  <input type="number" step="0.1" value={d.length} onChange={e => updateDoor(d.id, 'length', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">Sens</label>
                  <select value={d.orientation} onChange={e => updateDoor(d.id, 'orientation', e.target.value)} className="flex-1 px-2 py-1 text-[11px] border border-slate-200 rounded">
                    <option value="h">Horizontal</option>
                    <option value="v">Vertical</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] text-slate-500 w-12">Rot. (°)</label>
                  <input type="number" step="15" value={d.rotation || 0} onChange={e => updateDoor(d.id, 'rotation', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'windows' && (
          <div className="space-y-3">
            <button onClick={addWindow} className="w-full py-1.5 text-xs border border-blue-300 bg-blue-50 text-blue-700 rounded hover:bg-blue-100">+ Ajouter une fenêtre</button>
            {(project.windows || []).map(w => (
              <div key={w.id} className={`p-2 border rounded-md cursor-pointer ${selectedId === w.id ? 'border-purple-500 bg-purple-50' : 'border-slate-200'}`} onClick={() => setSelectedId(w.id)}>
                <div className="flex justify-between items-center mb-2">
                  <div className="text-[11px] font-semibold">{w.name}</div>
                  <button onClick={(e) => { e.stopPropagation(); deleteWindow(w.id); }} className="text-red-500 hover:text-red-700 text-xs">🗑</button>
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">X (m)</label>
                  <input type="number" step="0.1" value={w.x} onChange={e => updateWindow(w.id, 'x', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">Y (m)</label>
                  <input type="number" step="0.1" value={w.y} onChange={e => updateWindow(w.id, 'y', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">Long.</label>
                  <input type="number" step="0.1" value={w.length} onChange={e => updateWindow(w.id, 'length', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <label className="text-[11px] text-slate-500 w-12">Sens</label>
                  <select value={w.orientation} onChange={e => updateWindow(w.id, 'orientation', e.target.value)} className="flex-1 px-2 py-1 text-[11px] border border-slate-200 rounded">
                    <option value="h">Horizontal</option>
                    <option value="v">Vertical</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] text-slate-500 w-12">Rot. (°)</label>
                  <input type="number" step="15" value={w.rotation || 0} onChange={e => updateWindow(w.id, 'rotation', +e.target.value)} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'furn' && (
          <div>
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Palette</div>
            <div className="grid grid-cols-2 gap-1 mb-4">
              {FURNITURE_DEFS.map(def => (
                <button key={def.id} onClick={() => addFurniture(def)} className="p-1.5 text-[11px] border border-slate-200 rounded-md bg-white hover:bg-purple-50 hover:border-purple-300 transition-colors flex flex-col items-center">
                  <div className="w-6 h-3.5 mb-1 rounded-sm border" style={{ backgroundColor: def.fill, borderColor: def.stroke }}></div>
                  {def.id}
                </button>
              ))}
            </div>
            
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Sélectionné</div>
            {selectedId && project.furniture.find(f => f.id === selectedId) ? (() => {
              const f = project.furniture.find(f => f.id === selectedId)!;
              return (
                <div className="bg-slate-50 border border-slate-200 rounded-md p-2">
                  <div className="text-[11px] font-semibold mb-2">{f.type}</div>
                  <div className="flex items-center gap-2 mb-1">
                    <label className="text-[11px] text-slate-500 w-12">Larg.</label>
                    <input type="number" step="0.05" value={f.w} onChange={e => setProject(p => ({...p, furniture: p.furniture.map(x => x.id === f.id ? {...x, w: +e.target.value} : x)}))} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <label className="text-[11px] text-slate-500 w-12">Prof.</label>
                    <input type="number" step="0.05" value={f.h} onChange={e => setProject(p => ({...p, furniture: p.furniture.map(x => x.id === f.id ? {...x, h: +e.target.value} : x)}))} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <label className="text-[11px] text-slate-500 w-12">X (m)</label>
                    <input type="number" step="0.1" value={f.x} onChange={e => setProject(p => ({...p, furniture: p.furniture.map(x => x.id === f.id ? {...x, x: +e.target.value} : x)}))} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <label className="text-[11px] text-slate-500 w-12">Y (m)</label>
                    <input type="number" step="0.1" value={f.y} onChange={e => setProject(p => ({...p, furniture: p.furniture.map(x => x.id === f.id ? {...x, y: +e.target.value} : x)}))} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <label className="text-[11px] text-slate-500 w-12">Rot. (°)</label>
                    <input type="number" step="15" value={f.rotation || 0} onChange={e => setProject(p => ({...p, furniture: p.furniture.map(x => x.id === f.id ? {...x, rotation: +e.target.value} : x)}))} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
                  </div>
                  <div className="flex gap-1 mt-2">
                    <button onClick={() => setProject(p => ({...p, furniture: p.furniture.map(x => x.id === f.id ? {...x, w: x.h, h: x.w} : x)}))} className="flex-1 py-1 text-[11px] border border-slate-200 rounded bg-white hover:bg-slate-50">↻ 90°</button>
                    <button onClick={() => setProject(p => ({...p, furniture: p.furniture.filter(x => x.id !== f.id)}))} className="flex-1 py-1 text-[11px] border border-red-200 text-red-600 rounded bg-white hover:bg-red-50">🗑</button>
                  </div>
                </div>
              );
            })() : (
              <div className="text-[11px] text-slate-500 italic">Sélectionnez un meuble</div>
            )}
          </div>
        )}

        {activeTab === 'proj' && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <label className="text-[11px] text-slate-500 w-16">Titre</label>
              <input type="text" value={project.title} onChange={e => setProject(p => ({...p, title: e.target.value}))} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[11px] text-slate-500 w-16">Sous-titre</label>
              <input type="text" value={project.subtitle} onChange={e => setProject(p => ({...p, subtitle: e.target.value}))} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[11px] text-slate-500 w-16">Maître ouv.</label>
              <input type="text" value={project.owner} onChange={e => setProject(p => ({...p, owner: e.target.value}))} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[11px] text-slate-500 w-16">Échelle</label>
              <select value={project.scale} onChange={e => setProject(p => ({...p, scale: +e.target.value}))} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded">
                <option value="50">1:50</option>
                <option value="60">1:60</option>
                <option value="100">1:100</option>
                <option value="200">1:200</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[11px] text-slate-500 w-16">Ép. mur (m)</label>
              <input type="number" step="0.05" value={project.wallThickness} onChange={e => setProject(p => ({...p, wallThickness: +e.target.value}))} className="flex-1 px-2 py-1 text-xs border border-slate-200 rounded" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
