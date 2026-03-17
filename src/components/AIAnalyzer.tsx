import React, { useState, useRef, useEffect } from 'react';
import { ProjectState } from '../types';
import { analyzeSketch } from '../lib/gemini';
import { Upload, PenTool, Sparkles, Loader2 } from 'lucide-react';

interface AIAnalyzerProps {
  setProject: React.Dispatch<React.SetStateAction<ProjectState>>;
}

export function AIAnalyzer({ setProject }: AIAnalyzerProps) {
  const [mode, setMode] = useState<'upload' | 'draw'>('upload');
  const [image, setImage] = useState<{ b64: string, mime: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);
  const [type, setType] = useState('generic');
  const [unit, setUnit] = useState('m');
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });

  // Drawing logic
  useEffect(() => {
    if (mode === 'draw' && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2;
      }
    }
  }, [mode]);

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const rect = canvasRef.current!.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    setLastPos({ x: clientX - rect.left, y: clientY - rect.top });
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(lastPos.x, lastPos.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    setLastPos({ x, y });
  };

  const endDraw = () => setIsDrawing(false);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const data = ev.target?.result as string;
      setImage({
        b64: data.split(',')[1],
        mime: file.type
      });
      setResult(null);
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    let b64 = '';
    let mime = '';
    
    if (mode === 'draw') {
      if (!canvasRef.current) return;
      b64 = canvasRef.current.toDataURL('image/png').split(',')[1];
      mime = 'image/png';
    } else {
      if (!image) {
        setError('Veuillez importer une image');
        return;
      }
      b64 = image.b64;
      mime = image.mime;
    }

    setLoading(true);
    setError('');
    
    try {
      const data = await analyzeSketch(b64, mime, type, unit);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'analyse");
    } finally {
      setLoading(false);
    }
  };

  const applyPlan = () => {
    if (!result || !result.rooms) return;
    
    setProject(prev => ({
      ...prev,
      rooms: result.rooms.map((r: any, i: number) => ({
        id: r.id || `r${i}`,
        name: r.name || `Pièce ${i+1}`,
        x: r.x || 0,
        y: r.y || 0,
        width: r.width || 4,
        height: r.height || 4,
        color: r.color || '#ddeeff',
        wallTypes: r.wallTypes || { top: 'masonry', bottom: 'masonry', left: 'masonry', right: 'masonry' }
      })),
      doors: (result.doors || []).map((d: any, i: number) => ({
        id: d.id || `d${i}`,
        name: d.name || `Porte ${i+1}`,
        x: d.x || 0,
        y: d.y || 0,
        length: d.length || 0.8,
        orientation: d.orientation || 'h',
        rotation: d.rotation || 0
      })),
      windows: (result.windows || []).map((w: any, i: number) => ({
        id: w.id || `w${i}`,
        name: w.name || `Fenêtre ${i+1}`,
        x: w.x || 0,
        y: w.y || 0,
        length: w.length || 1.2,
        orientation: w.orientation || 'h',
        rotation: w.rotation || 0
      })),
      walls: (result.walls || []).map((w: any, i: number) => ({
        id: w.id || `wa${i}`,
        x: w.x || 0,
        y: w.y || 0,
        length: w.length || 4,
        orientation: w.orientation || 'h',
        rotation: w.rotation || 0,
        wallType: w.wallType || 'masonry'
      })),
      wallThickness: result.wall_thickness || 0.15,
      furniture: []
    }));
  };

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-3 text-[11px] leading-relaxed">
        <b className="text-purple-700">✨ IA 100% gratuite</b><br/>
        Convertit votre croquis manuscrit ou dessin en plan CAD automatiquement.
      </div>

      <div className="flex gap-1">
        <button 
          className={`flex-1 py-1.5 text-[11px] border rounded-md flex items-center justify-center gap-1.5 transition-colors ${mode === 'upload' ? 'bg-green-50 text-green-800 border-green-300' : 'bg-white text-slate-600 border-slate-200'}`}
          onClick={() => setMode('upload')}
        >
          <Upload size={14} /> Importer
        </button>
        <button 
          className={`flex-1 py-1.5 text-[11px] border rounded-md flex items-center justify-center gap-1.5 transition-colors ${mode === 'draw' ? 'bg-green-50 text-green-800 border-green-300' : 'bg-white text-slate-600 border-slate-200'}`}
          onClick={() => setMode('draw')}
        >
          <PenTool size={14} /> Dessiner
        </button>
      </div>

      {mode === 'upload' ? (
        <div>
          <label className="block border-2 border-dashed border-purple-300 rounded-lg p-4 text-center cursor-pointer hover:bg-purple-50 hover:border-purple-500 transition-colors bg-purple-50/50">
            <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
            <div className="text-2xl text-purple-600 mb-1">🖼️</div>
            <div className="text-xs font-medium text-purple-700">Cliquer ou déposer l'image</div>
            <div className="text-[10px] text-slate-400 mt-1">JPG · PNG · WEBP</div>
          </label>
          {image && (
            <img src={`data:${image.mime};base64,${image.b64}`} alt="Aperçu" className="mt-2 w-full rounded-md border border-slate-200 max-h-32 object-contain bg-slate-50" />
          )}
        </div>
      ) : (
        <div className="border-2 border-green-300 rounded-lg bg-white overflow-hidden">
          <div className="flex gap-1 p-1.5 bg-green-50 border-b border-slate-200">
            <button className="px-2 py-1 text-[11px] bg-white border border-slate-300 rounded hover:bg-slate-50" onClick={() => {
              if (canvasRef.current) {
                const ctx = canvasRef.current.getContext('2d');
                if (ctx) {
                  ctx.fillStyle = '#ffffff';
                  ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                }
              }
            }}>🗑️ Effacer</button>
          </div>
          <canvas 
            ref={canvasRef}
            width={220}
            height={180}
            className="w-full h-[180px] cursor-crosshair touch-none"
            onMouseDown={startDraw}
            onMouseMove={draw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={draw}
            onTouchEnd={endDraw}
          />
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <label className="text-[11px] text-slate-500 w-12">Type</label>
          <select value={type} onChange={e => setType(e.target.value)} className="flex-1 px-2 py-1 text-[11px] border border-slate-200 rounded bg-white">
            <option value="medical">Cabinet médical</option>
            <option value="office">Bureau / Open space</option>
            <option value="apartment">Appartement</option>
            <option value="house">Maison</option>
            <option value="generic">Plan générique</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-[11px] text-slate-500 w-12">Unité</label>
          <select value={unit} onChange={e => setUnit(e.target.value)} className="flex-1 px-2 py-1 text-[11px] border border-slate-200 rounded bg-white">
            <option value="m">Mètres</option>
            <option value="cm">Centimètres</option>
          </select>
        </div>
      </div>

      <button 
        onClick={handleAnalyze}
        disabled={loading || (mode === 'upload' && !image)}
        className="w-full py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-all bg-gradient-to-br from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
        {loading ? 'Analyse en cours...' : 'Analyser le croquis'}
      </button>

      {error && (
        <div className="p-2 text-[11px] text-red-600 bg-red-50 border border-red-200 rounded-md">
          {error}
        </div>
      )}

      {result && (
        <div className="p-2 bg-slate-50 border border-slate-200 rounded-md text-[11px] text-slate-600">
          <b className="text-purple-700">✓ {result.description || 'Plan analysé avec succès'}</b>
          <div className="mt-2">
            <b>Pièces ({result.rooms?.length || 0}) :</b>
            <div className="flex flex-wrap gap-1 mt-1">
              {result.rooms?.map((r: any, i: number) => (
                <span key={i} className="bg-purple-100 text-purple-700 border border-purple-200 rounded-full px-2 py-0.5 text-[10px]">
                  {r.name} {r.width}×{r.height}m
                </span>
              ))}
            </div>
          </div>
          <div className="mt-2">
            <b>Portes ({result.doors?.length || 0}) :</b>
            <div className="flex flex-wrap gap-1 mt-1">
              {result.doors?.map((d: any, i: number) => (
                <span key={i} className="bg-purple-100 text-purple-700 border border-purple-200 rounded-full px-2 py-0.5 text-[10px]">
                  {d.name} {d.length}m
                </span>
              ))}
            </div>
          </div>
          <div className="mt-2">
            <b>Fenêtres ({result.windows?.length || 0}) :</b>
            <div className="flex flex-wrap gap-1 mt-1">
              {result.windows?.map((w: any, i: number) => (
                <span key={i} className="bg-purple-100 text-purple-700 border border-purple-200 rounded-full px-2 py-0.5 text-[10px]">
                  {w.name} {w.length}m
                </span>
              ))}
            </div>
          </div>
          
          <button 
            onClick={applyPlan}
            className="w-full mt-3 py-1.5 text-[11px] font-semibold rounded bg-gradient-to-br from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 flex items-center justify-center gap-1.5"
          >
            ▶ Appliquer dans l'éditeur
          </button>
        </div>
      )}
    </div>
  );
}
