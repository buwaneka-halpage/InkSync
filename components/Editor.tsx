"use client";

import { useState, useRef, useEffect } from "react";
import { Download, Type, Palette, AlignLeft, Settings2, PenTool, Eraser } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface EditorProps {
  initialText: string;
  fontName: string;
}

export default function Editor({ initialText, fontName }: EditorProps) {
  const [text, setText] = useState(initialText);
  const [fontSize, setFontSize] = useState(24);
  const [color, setColor] = useState("#1e293b"); // Slate 800
  const [lineHeight, setLineHeight] = useState(1.5);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [isErasing, setIsErasing] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Canvas drawing logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.parentElement) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size to match parent
    const resizeCanvas = () => {
      if (canvas.parentElement) {
        // Save current drawing
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        if (tempCtx) {
          tempCtx.drawImage(canvas, 0, 0);
        }

        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;

        // Restore drawing
        if (tempCtx) {
          ctx.drawImage(tempCanvas, 0, 0);
        }
      }
    };
    
    resizeCanvas();
    
    const observer = new ResizeObserver(() => {
      resizeCanvas();
    });
    
    observer.observe(canvas.parentElement);
    
    return () => {
      observer.disconnect();
    };
  }, []);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawingMode) return;
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !isDrawingMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    if (isErasing) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 20;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    }

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleExport = async () => {
    if (!contentRef.current) return;
    
    try {
      const canvas = await html2canvas(contentRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("handwritten-document.pdf");
    } catch (err) {
      console.error("Export failed:", err);
      alert("Failed to export document.");
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
      {/* Sidebar Controls */}
      <div className="w-full lg:w-80 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col gap-6 overflow-y-auto">
        <div>
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2 mb-4">
            <Settings2 className="w-5 h-5" />
            Style Settings
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                <Type className="w-4 h-4" /> Font Size ({fontSize}px)
              </label>
              <input 
                type="range" 
                min="12" max="48" 
                value={fontSize} 
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                <AlignLeft className="w-4 h-4" /> Line Height ({lineHeight})
              </label>
              <input 
                type="range" 
                min="1" max="3" step="0.1"
                value={lineHeight} 
                onChange={(e) => setLineHeight(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Letter Spacing ({letterSpacing}px)
              </label>
              <input 
                type="range" 
                min="-2" max="10" step="0.5"
                value={letterSpacing} 
                onChange={(e) => setLetterSpacing(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                <Palette className="w-4 h-4" /> Ink Color
              </label>
              <div className="flex gap-2">
                {["#1e293b", "#1d4ed8", "#b91c1c", "#15803d"].map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-indigo-500 scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2 mb-4">
            <PenTool className="w-5 h-5" />
            Drawing Tools
          </h3>
          
          <div className="flex gap-2">
            <button
              onClick={() => { setIsDrawingMode(!isDrawingMode); setIsErasing(false); }}
              className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors ${
                isDrawingMode && !isErasing ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <PenTool className="w-4 h-4" /> Draw
            </button>
            <button
              onClick={() => { setIsDrawingMode(true); setIsErasing(true); }}
              className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors ${
                isDrawingMode && isErasing ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Eraser className="w-4 h-4" /> Erase
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Use drawing tools to sketch diagrams over the text.
          </p>
        </div>

        <div className="mt-auto pt-4 border-t border-slate-100">
          <button
            onClick={handleExport}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <Download className="w-5 h-5" /> Export PDF
          </button>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 bg-slate-100 rounded-2xl p-4 lg:p-8 overflow-y-auto border border-slate-200 shadow-inner relative">
        <div 
          ref={contentRef}
          className="bg-white mx-auto shadow-sm relative overflow-hidden"
          style={{ 
            width: '100%', 
            maxWidth: '800px', 
            minHeight: '1056px', // A4 proportion
            backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, #e2e8f0 31px, #e2e8f0 32px)',
            backgroundPosition: '0 40px',
          }}
        >
          {/* Text Area */}
          <div
            contentEditable={!isDrawingMode}
            onInput={(e) => setText(e.currentTarget.innerText)}
            className="w-full min-h-[1056px] outline-none p-12 whitespace-pre-wrap break-words"
            style={{
              fontFamily: `'${fontName}', cursive, sans-serif`,
              fontSize: `${fontSize}px`,
              color: color,
              lineHeight: lineHeight,
              letterSpacing: `${letterSpacing}px`,
              zIndex: 10,
              position: 'relative',
              pointerEvents: isDrawingMode ? 'none' : 'auto',
            }}
            dangerouslySetInnerHTML={{ __html: initialText.replace(/\n/g, '<br/>') }}
          />
          
          {/* Drawing Canvas Overlay */}
          <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="absolute top-0 left-0 w-full h-full"
            style={{
              zIndex: 20,
              pointerEvents: isDrawingMode ? 'auto' : 'none',
              cursor: isDrawingMode ? (isErasing ? 'cell' : 'crosshair') : 'default',
            }}
          />
        </div>
      </div>
    </div>
  );
}
