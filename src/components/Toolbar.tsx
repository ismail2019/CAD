import React from 'react';
import { MousePointer2, Hand, ZoomIn, ZoomOut, Maximize, Grid, Magnet, Ruler, Download, RotateCcw, Image as ImageIcon, Save } from 'lucide-react';

interface ToolbarProps {
  tool: 'sel' | 'pan';
  setTool: (t: 'sel' | 'pan') => void;
  zoom: number;
  setZoom: (z: number) => void;
  gridOn: boolean;
  setGridOn: (v: boolean) => void;
  snapOn: boolean;
  setSnapOn: (v: boolean) => void;
  dimsOn: boolean;
  setDimsOn: (v: boolean) => void;
  onClear: () => void;
  onSave: () => void;
}

export function Toolbar({ tool, setTool, zoom, setZoom, gridOn, setGridOn, snapOn, setSnapOn, dimsOn, setDimsOn, onClear, onSave }: ToolbarProps) {
  const btnClass = "flex items-center gap-1.5 px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-800 hover:bg-slate-50 transition-colors";
  const activeClass = "bg-blue-50 text-blue-700 border-blue-300 hover:bg-blue-50";

  const exportSVG = () => {
    const svgElement = document.getElementById('fp') as unknown as SVGSVGElement | null;
    if (!svgElement) return;
    
    const clonedSvg = svgElement.cloneNode(true) as SVGSVGElement;
    clonedSvg.style.transform = 'none';
    
    // Calculate bounding box of content to center it
    try {
      const contentGroup = svgElement.querySelector('#plan-content') as SVGGElement | null;
      const bbox = contentGroup ? contentGroup.getBBox() : svgElement.getBBox();
      const padding = 40;
      const exportWidth = bbox.width + padding * 2;
      const exportHeight = bbox.height + padding * 2;
      clonedSvg.setAttribute('viewBox', `${bbox.x - padding} ${bbox.y - padding} ${exportWidth} ${exportHeight}`);
      clonedSvg.setAttribute('width', exportWidth.toString());
      clonedSvg.setAttribute('height', exportHeight.toString());
      
      // Adjust background grid if present
      const gridRect = clonedSvg.querySelector('rect[fill="url(#gp)"]');
      if (gridRect) {
        gridRect.setAttribute('x', (bbox.x - padding).toString());
        gridRect.setAttribute('y', (bbox.y - padding).toString());
        gridRect.setAttribute('width', exportWidth.toString());
        gridRect.setAttribute('height', exportHeight.toString());
      }
    } catch (e) {
      // Fallback if getBBox fails
    }
    
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(clonedSvg);
    
    if(!source.match(/^<svg[^>]+xmlns="http\:\/\/www\.w3\.org\/2000\/svg"/)){
        source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    if(!source.match(/^<svg[^>]+"http\:\/\/www\.w3\.org\/1999\/xlink"/)){
        source = source.replace(/^<svg/, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
    }

    source = '<?xml version="1.0" standalone="no"?>\r\n' + source;
    const url = "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(source);

    const downloadLink = document.createElement("a");
    downloadLink.href = url;
    downloadLink.download = "plan.svg";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const exportJPEG = () => {
    const svgElement = document.getElementById('fp') as unknown as SVGSVGElement | null;
    if (!svgElement) return;

    const clonedSvg = svgElement.cloneNode(true) as SVGSVGElement;
    clonedSvg.style.transform = 'none';
    
    let exportWidth = 800;
    let exportHeight = 600;
    
    try {
      const contentGroup = svgElement.querySelector('#plan-content') as SVGGElement | null;
      const bbox = contentGroup ? contentGroup.getBBox() : svgElement.getBBox();
      const padding = 40;
      exportWidth = bbox.width + padding * 2;
      exportHeight = bbox.height + padding * 2;
      clonedSvg.setAttribute('viewBox', `${bbox.x - padding} ${bbox.y - padding} ${exportWidth} ${exportHeight}`);
      clonedSvg.setAttribute('width', exportWidth.toString());
      clonedSvg.setAttribute('height', exportHeight.toString());
      
      // Adjust background grid if present
      const gridRect = clonedSvg.querySelector('rect[fill="url(#gp)"]');
      if (gridRect) {
        gridRect.setAttribute('x', (bbox.x - padding).toString());
        gridRect.setAttribute('y', (bbox.y - padding).toString());
        gridRect.setAttribute('width', exportWidth.toString());
        gridRect.setAttribute('height', exportHeight.toString());
      }
    } catch (e) {
      // Fallback
    }
    
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(clonedSvg);
    
    if(!source.match(/^<svg[^>]+xmlns="http\:\/\/www\.w3\.org\/2000\/svg"/)){
        source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    if(!source.match(/^<svg[^>]+"http\:\/\/www\.w3\.org\/1999\/xlink"/)){
        source = source.replace(/^<svg/, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
    }

    const img = new Image();
    const svgBlob = new Blob([source], {type: "image/svg+xml;charset=utf-8"});
    const url = URL.createObjectURL(svgBlob);

    img.onload = function() {
      const canvas = document.createElement("canvas");
      const scale = 2;
      canvas.width = exportWidth * scale;
      canvas.height = exportHeight * scale;
      
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, exportWidth, exportHeight);
      
      URL.revokeObjectURL(url);
      
      const jpegUrl = canvas.toDataURL("image/jpeg", 0.9);
      const downloadLink = document.createElement("a");
      downloadLink.href = jpegUrl;
      downloadLink.download = "plan.jpg";
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    };
    img.src = url;
  };

  return (
    <div className="flex items-center gap-1.5 p-1.5 border-b border-slate-200 bg-white flex-wrap shrink-0">
      <button className={`${btnClass} ${tool === 'sel' ? activeClass : ''}`} onClick={() => setTool('sel')}>
        <MousePointer2 size={14} /> Sélect.
      </button>
      <button className={`${btnClass} ${tool === 'pan' ? activeClass : ''}`} onClick={() => setTool('pan')}>
        <Hand size={14} /> Pan
      </button>
      
      <div className="w-px h-4 bg-slate-200 mx-1 shrink-0" />
      
      <button className={btnClass} onClick={() => setZoom(Math.min(5, zoom * 1.2))}><ZoomIn size={14} /></button>
      <span className="text-[11px] text-slate-500 min-w-[36px] text-center">{Math.round(zoom * 100)}%</span>
      <button className={btnClass} onClick={() => setZoom(Math.max(0.2, zoom / 1.2))}><ZoomOut size={14} /></button>
      <button className={btnClass} onClick={() => setZoom(1)}><Maximize size={14} /></button>
      
      <div className="w-px h-4 bg-slate-200 mx-1 shrink-0" />
      
      <button className={`${btnClass} ${gridOn ? activeClass : ''}`} onClick={() => setGridOn(!gridOn)}><Grid size={14} /> Grille</button>
      <button className={`${btnClass} ${snapOn ? activeClass : ''}`} onClick={() => setSnapOn(!snapOn)}><Magnet size={14} /> Aimant</button>
      <button className={`${btnClass} ${dimsOn ? activeClass : ''}`} onClick={() => setDimsOn(!dimsOn)}><Ruler size={14} /> Cotes</button>
      
      <div className="w-px h-4 bg-slate-200 mx-1 shrink-0" />
      
      <button className={`${btnClass} bg-indigo-50 text-indigo-800 border-indigo-300 hover:bg-indigo-100`} onClick={onSave}>
        <Save size={14} /> Sauvegarder
      </button>

      <div className="w-px h-4 bg-slate-200 mx-1 shrink-0" />
      
      <button className={`${btnClass} bg-green-50 text-green-800 border-green-300 hover:bg-green-100`} onClick={exportSVG}>
        <Download size={14} /> SVG
      </button>
      <button className={`${btnClass} bg-orange-50 text-orange-800 border-orange-300 hover:bg-orange-100`} onClick={exportJPEG}>
        <ImageIcon size={14} /> JPEG
      </button>
      
      <button className={`${btnClass} text-red-600 hover:bg-red-50`} onClick={onClear}>
        <RotateCcw size={14} />
      </button>
    </div>
  );
}
