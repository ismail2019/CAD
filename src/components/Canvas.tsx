import React, { useRef, useState } from 'react';
import { ProjectState } from '../types';

const PX = 60;

interface CanvasProps {
  project: ProjectState;
  setProject: React.Dispatch<React.SetStateAction<ProjectState>>;
  tool: 'sel' | 'pan';
  zoom: number;
  setZoom: (z: number) => void;
  pan: { x: number, y: number };
  setPan: (p: { x: number, y: number }) => void;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  gridOn: boolean;
  snapOn: boolean;
  dimsOn: boolean;
}

export function Canvas({ project, setProject, tool, zoom, setZoom, pan, setPan, selectedId, setSelectedId, gridOn, snapOn, dimsOn }: CanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Dragging logic for doors, windows, furniture, walls, and labels
  const [dragItem, setDragItem] = useState<{ id: string, type: 'furn' | 'door' | 'window' | 'wall' | 'label', offX: number, offY: number } | null>(null);

  const L = React.useMemo(() => {
    const wt = project.wallThickness * PX;
    const minX = project.rooms.length > 0 ? Math.min(...project.rooms.map(r => r.x)) : 0;
    const minY = project.rooms.length > 0 ? Math.min(...project.rooms.map(r => r.y)) : 0;
    const maxX = project.rooms.length > 0 ? Math.max(...project.rooms.map(r => r.x + r.width)) : 10;
    const maxY = project.rooms.length > 0 ? Math.max(...project.rooms.map(r => r.y + r.height)) : 10;
    const tw = maxX - minX;
    const th = maxY - minY;
    return { wt, minX, minY, maxX, maxY, tw, th };
  }, [project]);

  const OX = 34;
  const OY = 34;
  const ox = OX + L.wt - L.minX * PX;
  const oy = OY + L.wt - L.minY * PX;
  const vbW = Math.max(800, L.tw * PX + L.wt * 2 + OX * 2 + 34);
  const vbH = Math.max(600, L.th * PX + L.wt * 2 + OY * 2 + 54);

  const startDrag = (e: React.MouseEvent, id: string, type: 'furn' | 'door' | 'window' | 'wall' | 'label') => {
    if (tool !== 'sel') return;
    e.preventDefault();
    e.stopPropagation();
    
    let item;
    if (type === 'furn') item = project.furniture.find(x => x.id === id);
    if (type === 'door') item = project.doors.find(x => x.id === id);
    if (type === 'window') item = project.windows?.find(x => x.id === id);
    if (type === 'wall') item = project.walls?.find(x => x.id === id);
    if (type === 'label') {
      const room = project.rooms.find(x => x.id === id);
      if (room) {
        item = { x: room.labelX !== undefined ? room.labelX : room.x + room.width / 2, y: room.labelY !== undefined ? room.labelY : room.y + room.height / 2 };
      }
    }
    
    if (!item || !wrapRef.current) return;
    
    setSelectedId(type === 'label' ? `label-${id}` : id);
    
    const bb = wrapRef.current.getBoundingClientRect();
    setDragItem({
      id,
      type,
      offX: (e.clientX - bb.left - pan.x) / zoom - (ox + item.x * PX),
      offY: (e.clientY - bb.top - pan.y) / zoom - (oy + item.y * PX)
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (tool === 'pan' || e.button === 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
      setPanStart({ ...pan });
      e.preventDefault();
    } else if (tool === 'sel') {
      if (!(e.target as Element).closest('[data-id]')) {
        setSelectedId(null);
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({
        x: panStart.x + (e.clientX - dragStart.x),
        y: panStart.y + (e.clientY - dragStart.y)
      });
    } else if (dragItem && wrapRef.current) {
      const bb = wrapRef.current.getBoundingClientRect();
      const s = snapOn ? 0.1 : 0.02;
      
      let newX = ((e.clientX - bb.left - pan.x) / zoom - dragItem.offX - ox) / PX;
      let newY = ((e.clientY - bb.top - pan.y) / zoom - dragItem.offY - oy) / PX;
      
      newX = Math.round(newX / s) * s;
      newY = Math.round(newY / s) * s;

      setProject(prev => {
        if (dragItem.type === 'furn') {
          return { ...prev, furniture: prev.furniture.map(f => f.id === dragItem.id ? { ...f, x: newX, y: newY } : f) };
        }
        if (dragItem.type === 'door') {
          return { ...prev, doors: prev.doors.map(d => d.id === dragItem.id ? { ...d, x: newX, y: newY } : d) };
        }
        if (dragItem.type === 'window') {
          return { ...prev, windows: (prev.windows || []).map(w => w.id === dragItem.id ? { ...w, x: newX, y: newY } : w) };
        }
        if (dragItem.type === 'wall') {
          return { ...prev, walls: (prev.walls || []).map(w => w.id === dragItem.id ? { ...w, x: newX, y: newY } : w) };
        }
        if (dragItem.type === 'label') {
          return { ...prev, rooms: prev.rooms.map(r => r.id === dragItem.id ? { ...r, labelX: newX, labelY: newY } : r) };
        }
        return prev;
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragItem(null);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const d = e.deltaY > 0 ? 0.88 : 1.12;
    if (!wrapRef.current) return;
    const bb = wrapRef.current.getBoundingClientRect();
    const mx = e.clientX - bb.left;
    const my = e.clientY - bb.top;
    
    setPan({
      x: mx - (mx - pan.x) * d,
      y: my - (my - pan.y) * d
    });
    setZoom(Math.max(0.2, Math.min(5, zoom * d)));
  };

  return (
    <div 
      ref={wrapRef}
      className={`flex-1 relative overflow-hidden bg-[#e8e8e4] ${tool === 'pan' ? 'cursor-grab' : ''} ${isDragging ? 'cursor-grabbing' : ''}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      <svg 
        id="fp" 
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: '0 0' }}
        viewBox={`0 0 ${vbW} ${vbH}`}
        width={vbW}
        height={vbH}
        className="absolute top-0 left-0"
      >
        <defs>
          <pattern id="gp" width="6" height="6" patternUnits="userSpaceOnUse">
            <path d="M6 0L0 0 0 6" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="0.4" />
          </pattern>
          <pattern id="hp" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="5" stroke="#94a3b8" strokeWidth="1.2" opacity="0.5" />
          </pattern>
        </defs>

        {gridOn && <rect x="0" y="0" width={vbW} height={vbH} fill="url(#gp)" />}

        <g id="plan-content">
        {/* Rooms Background */}
        {project.rooms.map(r => (
          <rect key={`bg-${r.id}`} x={ox + r.x * PX} y={oy + r.y * PX} width={r.width * PX} height={r.height * PX} fill={r.color} opacity="0.45" />
        ))}

        {/* Walls */}
        <g strokeWidth="0.7">
          {project.rooms.map(r => {
            const rx = ox + r.x * PX;
            const ry = oy + r.y * PX;
            const rw = r.width * PX;
            const rh = r.height * PX;
            
            const getStyle = (type?: 'masonry' | 'aluminum' | 'none') => {
              if (type === 'aluminum') return { fill: '#000000', stroke: '#000000' };
              if (type === 'none') return { fill: 'none', stroke: 'none' };
              return { fill: 'url(#hp)', stroke: '#94a3b8' };
            };
            
            const wt = r.wallTypes || { top: 'masonry', bottom: 'masonry', left: 'masonry', right: 'masonry' };
            
            return (
              <g key={`walls-${r.id}`}>
                {wt.top !== 'none' && <rect x={rx - L.wt / 2} y={ry - L.wt / 2} width={rw + L.wt} height={L.wt} {...getStyle(wt.top)} />}
                {wt.bottom !== 'none' && <rect x={rx - L.wt / 2} y={ry + rh - L.wt / 2} width={rw + L.wt} height={L.wt} {...getStyle(wt.bottom)} />}
                {wt.left !== 'none' && <rect x={rx - L.wt / 2} y={ry - L.wt / 2} width={L.wt} height={rh + L.wt} {...getStyle(wt.left)} />}
                {wt.right !== 'none' && <rect x={rx + rw - L.wt / 2} y={ry - L.wt / 2} width={L.wt} height={rh + L.wt} {...getStyle(wt.right)} />}
              </g>
            );
          })}
          {(project.walls || []).map(w => {
            const cx = ox + w.x * PX;
            const cy = oy + w.y * PX;
            const len = w.length * PX;
            const isSel = selectedId === w.id;
            
            const getStyle = (type?: 'masonry' | 'aluminum') => {
              if (type === 'aluminum') return { fill: '#000000', stroke: '#000000' };
              return { fill: 'url(#hp)', stroke: '#94a3b8' };
            };
            const style = getStyle(w.wallType);
            
            return (
              <g 
                key={w.id} 
                data-id={w.id} 
                className={tool === 'sel' ? 'cursor-move' : 'cursor-pointer'} 
                onMouseDown={(e) => startDrag(e, w.id, 'wall')} 
                onClick={(e) => { e.stopPropagation(); setSelectedId(w.id); }}
                transform={`rotate(${w.rotation || 0} ${cx} ${cy})`}
              >
                {w.orientation === 'h' ? (
                  <rect x={cx - len / 2} y={cy - L.wt / 2} width={len} height={L.wt} {...style} />
                ) : (
                  <rect x={cx - L.wt / 2} y={cy - len / 2} width={L.wt} height={len} {...style} />
                )}
                {isSel && (
                  w.orientation === 'h' ? (
                    <rect x={cx - len / 2 - 3} y={cy - L.wt / 2 - 3} width={len + 6} height={L.wt + 6} fill="none" stroke="#7c3aed" strokeWidth="1.5" strokeDasharray="4 2" rx="2" />
                  ) : (
                    <rect x={cx - L.wt / 2 - 3} y={cy - len / 2 - 3} width={L.wt + 6} height={len + 6} fill="none" stroke="#7c3aed" strokeWidth="1.5" strokeDasharray="4 2" rx="2" />
                  )
                )}
              </g>
            );
          })}
        </g>

        {/* Doors */}
        {project.doors.map(d => {
          const sw = d.length * PX;
          const isSel = selectedId === d.id;
          const cx = ox + d.x * PX;
          const cy = oy + d.y * PX;
          
          if (d.orientation === 'h') {
            return (
              <g key={d.id} data-id={d.id} className={tool === 'sel' ? 'cursor-move' : 'cursor-pointer'} onMouseDown={(e) => startDrag(e, d.id, 'door')} onClick={(e) => { e.stopPropagation(); setSelectedId(d.id); }} transform={`rotate(${d.rotation || 0} ${cx} ${cy})`}>
                <rect x={cx - sw / 2} y={cy - L.wt / 2} width={sw} height={L.wt} fill="#ffffff" stroke="none" />
                <line x1={cx - sw / 2} y1={cy - L.wt / 2} x2={cx - sw / 2} y2={cy + L.wt / 2} stroke="#64748b" strokeWidth="1" />
                <line x1={cx + sw / 2} y1={cy - L.wt / 2} x2={cx + sw / 2} y2={cy + L.wt / 2} stroke="#64748b" strokeWidth="1" />
                <line x1={cx - sw / 2} y1={cy + L.wt / 2} x2={cx - sw / 2} y2={cy + L.wt / 2 - sw} stroke="#1e293b" strokeWidth="2" />
                <path d={`M ${cx - sw / 2} ${cy + L.wt / 2 - sw} A ${sw} ${sw} 0 0 1 ${cx + sw / 2} ${cy + L.wt / 2}`} fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />
                {isSel && <rect x={cx - sw / 2 - 3} y={cy - sw - 3} width={sw + 6} height={sw + L.wt + 6} fill="none" stroke="#7c3aed" strokeWidth="1.5" strokeDasharray="4 2" rx="2" />}
              </g>
            );
          } else {
            return (
              <g key={d.id} data-id={d.id} className={tool === 'sel' ? 'cursor-move' : 'cursor-pointer'} onMouseDown={(e) => startDrag(e, d.id, 'door')} onClick={(e) => { e.stopPropagation(); setSelectedId(d.id); }} transform={`rotate(${d.rotation || 0} ${cx} ${cy})`}>
                <rect x={cx - L.wt / 2} y={cy - sw / 2} width={L.wt} height={sw} fill="#ffffff" stroke="none" />
                <line x1={cx - L.wt / 2} y1={cy - sw / 2} x2={cx + L.wt / 2} y2={cy - sw / 2} stroke="#64748b" strokeWidth="1" />
                <line x1={cx - L.wt / 2} y1={cy + sw / 2} x2={cx + L.wt / 2} y2={cy + sw / 2} stroke="#64748b" strokeWidth="1" />
                <line x1={cx - L.wt / 2} y1={cy - sw / 2} x2={cx - L.wt / 2 + sw} y2={cy - sw / 2} stroke="#1e293b" strokeWidth="2" />
                <path d={`M ${cx - L.wt / 2 + sw} ${cy - sw / 2} A ${sw} ${sw} 0 0 1 ${cx - L.wt / 2} ${cy + sw / 2}`} fill="none" stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />
                {isSel && <rect x={cx - 3} y={cy - sw / 2 - 3} width={sw + L.wt + 6} height={sw + 6} fill="none" stroke="#7c3aed" strokeWidth="1.5" strokeDasharray="4 2" rx="2" />}
              </g>
            );
          }
        })}

        {/* Windows */}
        {project.windows?.map(w => {
          const sw = w.length * PX;
          const isSel = selectedId === w.id;
          const cx = ox + w.x * PX;
          const cy = oy + w.y * PX;
          
          if (w.orientation === 'h') {
            return (
              <g key={w.id} data-id={w.id} className={tool === 'sel' ? 'cursor-move' : 'cursor-pointer'} onMouseDown={(e) => startDrag(e, w.id, 'window')} onClick={(e) => { e.stopPropagation(); setSelectedId(w.id); }} transform={`rotate(${w.rotation || 0} ${cx} ${cy})`}>
                <rect x={cx - sw / 2} y={cy - L.wt / 2} width={sw} height={L.wt} fill="#e0f2fe" stroke="none" />
                <line x1={cx - sw / 2} y1={cy - L.wt / 2} x2={cx - sw / 2} y2={cy + L.wt / 2} stroke="#64748b" strokeWidth="1" />
                <line x1={cx + sw / 2} y1={cy - L.wt / 2} x2={cx + sw / 2} y2={cy + L.wt / 2} stroke="#64748b" strokeWidth="1" />
                <line x1={cx - sw / 2} y1={cy - 2} x2={cx + sw / 2} y2={cy - 2} stroke="#0284c7" strokeWidth="1" />
                <line x1={cx - sw / 2} y1={cy + 2} x2={cx + sw / 2} y2={cy + 2} stroke="#0284c7" strokeWidth="1" />
                {isSel && <rect x={cx - sw / 2 - 3} y={cy - L.wt / 2 - 3} width={sw + 6} height={L.wt + 6} fill="none" stroke="#7c3aed" strokeWidth="1.5" strokeDasharray="4 2" rx="2" />}
              </g>
            );
          } else {
            return (
              <g key={w.id} data-id={w.id} className={tool === 'sel' ? 'cursor-move' : 'cursor-pointer'} onMouseDown={(e) => startDrag(e, w.id, 'window')} onClick={(e) => { e.stopPropagation(); setSelectedId(w.id); }} transform={`rotate(${w.rotation || 0} ${cx} ${cy})`}>
                <rect x={cx - L.wt / 2} y={cy - sw / 2} width={L.wt} height={sw} fill="#e0f2fe" stroke="none" />
                <line x1={cx - L.wt / 2} y1={cy - sw / 2} x2={cx + L.wt / 2} y2={cy - sw / 2} stroke="#64748b" strokeWidth="1" />
                <line x1={cx - L.wt / 2} y1={cy + sw / 2} x2={cx + L.wt / 2} y2={cy + sw / 2} stroke="#64748b" strokeWidth="1" />
                <line x1={cx - 2} y1={cy - sw / 2} x2={cx - 2} y2={cy + sw / 2} stroke="#0284c7" strokeWidth="1" />
                <line x1={cx + 2} y1={cy - sw / 2} x2={cx + 2} y2={cy + sw / 2} stroke="#0284c7" strokeWidth="1" />
                {isSel && <rect x={cx - L.wt / 2 - 3} y={cy - sw / 2 - 3} width={L.wt + 6} height={sw + 6} fill="none" stroke="#7c3aed" strokeWidth="1.5" strokeDasharray="4 2" rx="2" />}
              </g>
            );
          }
        })}

        {/* Furniture */}
        {project.furniture.map(f => {
          const pw = f.w * PX;
          const ph = f.h * PX;
          const px = ox + f.x * PX - pw / 2;
          const py = oy + f.y * PX - ph / 2;
          const cx = px + pw / 2;
          const cy = py + ph / 2;
          const isSel = selectedId === f.id;
          
          return (
            <g 
              key={f.id} 
              data-id={f.id} 
              className={tool === 'sel' ? 'cursor-move' : ''}
              onMouseDown={(e) => startDrag(e, f.id, 'furn')}
              onClick={(e) => { e.stopPropagation(); setSelectedId(f.id); }}
              transform={`rotate(${f.rotation || 0} ${cx} ${cy})`}
            >
              {f.type === 'bed' || f.type === 'bed_single' ? (
                <g>
                  <rect x={px} y={py} width={pw} height={ph} fill={f.fill} stroke={f.stroke} strokeWidth="1" rx="2" />
                  <rect x={px + 4} y={py + 4} width={pw/2 - 6} height={ph * 0.25} fill="#fff" stroke={f.stroke} strokeWidth="0.8" rx="2" />
                  {f.type === 'bed' && <rect x={px + pw/2 + 2} y={py + 4} width={pw/2 - 6} height={ph * 0.25} fill="#fff" stroke={f.stroke} strokeWidth="0.8" rx="2" />}
                  <line x1={px} y1={py + ph * 0.35} x2={px + pw} y2={py + ph * 0.35} stroke={f.stroke} strokeWidth="1" />
                </g>
              ) : f.type === 'sofa' ? (
                <g>
                  <rect x={px} y={py} width={pw} height={ph} fill={f.fill} stroke={f.stroke} strokeWidth="1" rx="3" />
                  <rect x={px + 4} y={py + 4} width={pw - 8} height={ph - 12} fill="#e2e8f0" stroke={f.stroke} strokeWidth="0.8" rx="2" />
                  <path d={`M ${px+4} ${py+ph-8} L ${px+pw-4} ${py+ph-8}`} stroke={f.stroke} strokeWidth="0.8" />
                </g>
              ) : f.type === 'dining' ? (
                <g>
                  <rect x={px + pw*0.1} y={py + ph*0.1} width={pw*0.8} height={ph*0.8} fill={f.fill} stroke={f.stroke} strokeWidth="1" rx="2" />
                  <rect x={px + pw*0.2} y={py} width={pw*0.2} height={ph*0.1} fill="#fff" stroke={f.stroke} strokeWidth="0.8" />
                  <rect x={px + pw*0.6} y={py} width={pw*0.2} height={ph*0.1} fill="#fff" stroke={f.stroke} strokeWidth="0.8" />
                  <rect x={px + pw*0.2} y={py + ph*0.9} width={pw*0.2} height={ph*0.1} fill="#fff" stroke={f.stroke} strokeWidth="0.8" />
                  <rect x={px + pw*0.6} y={py + ph*0.9} width={pw*0.2} height={ph*0.1} fill="#fff" stroke={f.stroke} strokeWidth="0.8" />
                </g>
              ) : f.type === 'meeting_table' ? (
                <g>
                  <rect x={px + pw*0.1} y={py + ph*0.1} width={pw*0.8} height={ph*0.8} fill={f.fill} stroke={f.stroke} strokeWidth="1" rx="10" />
                  <rect x={px + pw*0.25} y={py} width={pw*0.15} height={ph*0.15} fill="#334155" stroke="#1e293b" strokeWidth="0.8" rx="2" />
                  <rect x={px + pw*0.6} y={py} width={pw*0.15} height={ph*0.15} fill="#334155" stroke="#1e293b" strokeWidth="0.8" rx="2" />
                  <rect x={px + pw*0.25} y={py + ph*0.85} width={pw*0.15} height={ph*0.15} fill="#334155" stroke="#1e293b" strokeWidth="0.8" rx="2" />
                  <rect x={px + pw*0.6} y={py + ph*0.85} width={pw*0.15} height={ph*0.15} fill="#334155" stroke="#1e293b" strokeWidth="0.8" rx="2" />
                  <rect x={px} y={py + ph*0.35} width={pw*0.1} height={ph*0.3} fill="#334155" stroke="#1e293b" strokeWidth="0.8" rx="2" />
                  <rect x={px + pw*0.9} y={py + ph*0.35} width={pw*0.1} height={ph*0.3} fill="#334155" stroke="#1e293b" strokeWidth="0.8" rx="2" />
                </g>
              ) : f.type === 'placard' ? (
                <g>
                  <rect x={px} y={py} width={pw} height={ph} fill={f.fill} stroke={f.stroke} strokeWidth="1" />
                  <line x1={px} y1={py} x2={px + pw} y2={py + ph} stroke={f.stroke} strokeWidth="0.5" />
                  <line x1={px + pw} y1={py} x2={px} y2={py + ph} stroke={f.stroke} strokeWidth="0.5" />
                </g>
              ) : f.type === 'toilet' ? (
                <g>
                  <rect x={px + pw*0.2} y={py} width={pw*0.6} height={ph*0.3} fill={f.fill} stroke={f.stroke} strokeWidth="1" rx="2" />
                  <ellipse cx={px + pw/2} cy={py + ph*0.65} rx={pw*0.25} ry={ph*0.35} fill="#fff" stroke={f.stroke} strokeWidth="1" />
                </g>
              ) : f.type === 'sink' ? (
                <g>
                  <rect x={px} y={py} width={pw} height={ph} fill={f.fill} stroke={f.stroke} strokeWidth="1" />
                  <ellipse cx={px + pw/2} cy={py + ph/2} rx={pw*0.35} ry={ph*0.3} fill="#f8fafc" stroke={f.stroke} strokeWidth="0.8" />
                  <circle cx={px + pw/2} cy={py + ph*0.2} r="2" fill={f.stroke} />
                </g>
              ) : f.type === 'tub' ? (
                <g>
                  <rect x={px} y={py} width={pw} height={ph} fill={f.fill} stroke={f.stroke} strokeWidth="1" />
                  <rect x={px + 4} y={py + 4} width={pw - 8} height={ph - 8} fill="#f8fafc" stroke={f.stroke} strokeWidth="0.8" rx="8" />
                  <circle cx={px + pw - 12} cy={py + ph/2} r="3" fill={f.stroke} />
                </g>
              ) : f.type === 'office_chair' ? (
                <g>
                  <rect x={px + pw*0.1} y={py + ph*0.1} width={pw*0.8} height={ph*0.8} fill={f.fill} stroke={f.stroke} strokeWidth="1" rx="4" />
                  <rect x={px + pw*0.2} y={py} width={pw*0.6} height={ph*0.2} fill="#1e293b" stroke={f.stroke} strokeWidth="0.8" rx="2" />
                  <rect x={px} y={py + ph*0.3} width={pw*0.15} height={ph*0.4} fill="#1e293b" stroke={f.stroke} strokeWidth="0.8" rx="1" />
                  <rect x={px + pw*0.85} y={py + ph*0.3} width={pw*0.15} height={ph*0.4} fill="#1e293b" stroke={f.stroke} strokeWidth="0.8" rx="1" />
                </g>
              ) : f.type === 'pc' ? (
                <g>
                  <rect x={px + pw*0.1} y={py + ph*0.2} width={pw*0.8} height={ph*0.6} fill={f.fill} stroke={f.stroke} strokeWidth="1" rx="1" />
                  <rect x={px + pw*0.2} y={py + ph*0.8} width={pw*0.6} height={ph*0.2} fill="#64748b" stroke={f.stroke} strokeWidth="0.8" />
                </g>
              ) : f.type === 'cabinet' ? (
                <g>
                  <rect x={px} y={py} width={pw} height={ph} fill={f.fill} stroke={f.stroke} strokeWidth="1" />
                  <line x1={px} y1={py + ph/2} x2={px + pw} y2={py + ph/2} stroke={f.stroke} strokeWidth="0.8" />
                  <rect x={px + pw/2 - 4} y={py + ph*0.2} width="8" height="2" fill={f.stroke} />
                  <rect x={px + pw/2 - 4} y={py + ph*0.7} width="8" height="2" fill={f.stroke} />
                </g>
              ) : (
                <rect x={px} y={py} width={pw} height={ph} fill={f.fill} stroke={f.stroke} strokeWidth="1" />
              )}
              
              {isSel && (
                <>
                  <rect x={px - 4} y={py - 4} width={pw + 8} height={ph + 8} fill="none" stroke="#7c3aed" strokeWidth="1" strokeDasharray="4 2" rx="4" />
                  {[[px + pw / 2, py - 4], [px + pw + 4, py + ph / 2], [px + pw / 2, py + ph + 4], [px - 4, py + ph / 2]].map(([hx, hy], i) => (
                    <rect key={i} x={hx - 3} y={hy - 3} width="6" height="6" fill="#fff" stroke="#7c3aed" strokeWidth="1" rx="1" />
                  ))}
                </>
              )}
            </g>
          );
        })}

        {/* Dimensions */}
        {dimsOn && project.rooms.map(r => (
          <g key={`dim-${r.id}`} stroke="#94a3b8" strokeWidth="0.6" fill="none" fontSize="9" className="font-sans" textAnchor="middle">
            <line x1={ox + r.x * PX} y1={oy + r.y * PX - 10} x2={ox + (r.x + r.width) * PX} y2={oy + r.y * PX - 10} />
            <line x1={ox + r.x * PX} y1={oy + r.y * PX - 13} x2={ox + r.x * PX} y2={oy + r.y * PX - 7} />
            <line x1={ox + (r.x + r.width) * PX} y1={oy + r.y * PX - 13} x2={ox + (r.x + r.width) * PX} y2={oy + r.y * PX - 7} />
            <text x={ox + (r.x + r.width / 2) * PX} y={oy + r.y * PX - 15} fill="#94a3b8" stroke="none">{r.width.toFixed(2)} m</text>
            
            <line x1={ox + r.x * PX - 10} y1={oy + r.y * PX} x2={ox + r.x * PX - 10} y2={oy + (r.y + r.height) * PX} />
            <line x1={ox + r.x * PX - 13} y1={oy + r.y * PX} x2={ox + r.x * PX - 7} y2={oy + r.y * PX} />
            <line x1={ox + r.x * PX - 13} y1={oy + (r.y + r.height) * PX} x2={ox + r.x * PX - 7} y2={oy + (r.y + r.height) * PX} />
            <text x={ox + r.x * PX - 15} y={oy + (r.y + r.height / 2) * PX} fill="#94a3b8" stroke="none" transform={`rotate(-90, ${ox + r.x * PX - 15}, ${oy + (r.y + r.height / 2) * PX})`}>{r.height.toFixed(2)} m</text>
          </g>
        ))}

        {/* Title Block */}
        <g>
          <rect x={OX} y={OY + L.th * PX + L.wt * 2 + 8} width={L.tw * PX + L.wt * 2} height={28} fill="#fff" stroke="#e2e8f0" strokeWidth="0.5" />
          <line x1={OX + (L.tw * PX + L.wt * 2) * .55} y1={OY + L.th * PX + L.wt * 2 + 8} x2={OX + (L.tw * PX + L.wt * 2) * .55} y2={OY + L.th * PX + L.wt * 2 + 36} stroke="#e2e8f0" strokeWidth="0.5" />
          <text x={OX + (L.tw * PX + L.wt * 2) * .275} y={OY + L.th * PX + L.wt * 2 + 19} textAnchor="middle" fontSize="12" fontWeight="500" fill="#0f172a" className="font-sans">{project.title}</text>
          <text x={OX + (L.tw * PX + L.wt * 2) * .275} y={OY + L.th * PX + L.wt * 2 + 30} textAnchor="middle" fontSize="9" fill="#94a3b8" className="font-sans">{project.subtitle} · 1:{project.scale}</text>
          <text x={OX + (L.tw * PX + L.wt * 2) * .775} y={OY + L.th * PX + L.wt * 2 + 19} textAnchor="middle" fontSize="9" fill="#94a3b8" className="font-sans">{new Date().toLocaleDateString('fr-FR')}</text>
          <text x={OX + (L.tw * PX + L.wt * 2) * .775} y={OY + L.th * PX + L.wt * 2 + 30} textAnchor="middle" fontSize="9" fill="#94a3b8" className="font-sans">{project.owner}</text>
        </g>

        {/* North Arrow */}
        <g transform={`translate(${OX + L.tw * PX + L.wt * 2 - 14}, ${OY + L.th * PX + L.wt * 2 + 22}) rotate(${project.north})`}>
          <circle cx="0" cy="0" r="11" fill="none" stroke="#94a3b8" strokeWidth="0.5" />
          <polygon points="0,-9 2.5,2 0,0 -2.5,2" fill="#334155" />
          <text x="0" y="-12" textAnchor="middle" fontSize="8" fill="#64748b" className="font-sans">N</text>
        </g>

        {/* Room Labels (Rendered last to be on top) */}
        {project.rooms.map(r => {
          const defaultX = r.x + r.width / 2;
          const defaultY = r.y + r.height / 2;
          const lx = r.labelX !== undefined ? r.labelX : defaultX;
          const ly = r.labelY !== undefined ? r.labelY : defaultY;
          const x = ox + lx * PX;
          const y = oy + ly * PX;
          const isSel = selectedId === `label-${r.id}`;
          
          return (
            <g 
              key={`label-${r.id}`}
              data-id={`label-${r.id}`}
              className={tool === 'sel' ? 'cursor-move' : ''}
              onMouseDown={(e) => startDrag(e, r.id, 'label')}
              onClick={(e) => { e.stopPropagation(); setSelectedId(`label-${r.id}`); }}
            >
              <text x={x} y={y - 8} textAnchor="middle" fontSize="11" fill="#1e293b" opacity="0.75" className="font-sans select-none">{r.name}</text>
              <text x={x} y={y + 8} textAnchor="middle" fontSize="9" fill="#94a3b8" className="font-sans select-none">
                {`${r.width.toFixed(1)}×${r.height.toFixed(1)} m · ${(r.width * r.height).toFixed(2)} m²`}
              </text>
              {isSel && (
                <rect x={x - 40} y={y - 20} width={80} height={35} fill="none" stroke="#7c3aed" strokeWidth="1" strokeDasharray="2 2" />
              )}
            </g>
          );
        })}
        </g>
      </svg>
      
      <div className="absolute bottom-2 left-2 text-[10px] text-slate-500 bg-white/90 border border-slate-200 rounded px-2 py-1 pointer-events-none z-10">
        Sélect. · Scroll=zoom · Espace+glisser=pan · Ctrl+C/Ctrl+V=copier/coller
      </div>
    </div>
  );
}
