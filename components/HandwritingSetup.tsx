"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, Loader2, CheckCircle2 } from "lucide-react";
import { analyzeHandwriting } from "@/lib/gemini";

interface HandwritingSetupProps {
  onComplete: (fontName: string) => void;
}

export default function HandwritingSetup({ onComplete }: HandwritingSetupProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<{ fontName: string; reasoning: string } | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setError(null);
    setResult(null);
    setIsAnalyzing(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;
      setPreview(base64Data);
      const base64Image = base64Data.split(",")[1];
      const mimeType = file.type;

      try {
        const res = await analyzeHandwriting(base64Image, mimeType);
        if (res && res.fontName) {
          setResult(res);
        } else {
          setError("Could not determine a matching font.");
        }
      } catch (err) {
        console.error(err);
        setError("Failed to analyze handwriting. Please try again.");
      } finally {
        setIsAnalyzing(false);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".webp"],
    },
    maxFiles: 1,
  });

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow-sm border border-slate-200">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-slate-800 mb-2">Step 1: Learn Your Handwriting</h2>
        <p className="text-slate-500">Upload a clear photo of your handwriting. We'll analyze it to find the perfect digital match.</p>
      </div>

      {!result ? (
        <div
          {...getRootProps()}
          className={`relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors
            ${isDragActive ? "border-indigo-500 bg-indigo-50" : "border-slate-300 hover:border-slate-400 bg-slate-50"}
            ${isAnalyzing ? "pointer-events-none opacity-70" : ""}
          `}
        >
          <input {...getInputProps()} />
          
          {isAnalyzing ? (
            <div className="flex flex-col items-center justify-center space-y-4">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
              <p className="text-indigo-600 font-medium">Analyzing your handwriting style...</p>
            </div>
          ) : preview ? (
            <div className="flex flex-col items-center justify-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              <p className="text-emerald-600 font-medium">Sample uploaded successfully!</p>
              <img src={preview} alt="Handwriting sample" className="max-h-32 rounded-lg shadow-sm mt-4 object-contain" />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm">
                <UploadCloud className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <p className="text-slate-700 font-medium">Drag & drop your handwriting sample here</p>
                <p className="text-slate-400 text-sm mt-1">or click to browse files (JPEG, PNG)</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-indigo-50 rounded-xl p-6 border border-indigo-100 text-center">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Match Found!</h3>
          <p className="text-slate-600 mb-4">{result.reasoning}</p>
          <div className="p-4 bg-white rounded-lg border border-slate-200 mb-6">
            <p className="text-sm text-slate-500 mb-2">Your digital handwriting font:</p>
            <p className="text-3xl" style={{ fontFamily: `'${result.fontName}', cursive, sans-serif` }}>
              The quick brown fox jumps over the lazy dog.
            </p>
          </div>
          <button
            onClick={() => onComplete(result.fontName)}
            className="w-full sm:w-auto px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors"
          >
            Continue to Document Upload
          </button>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg text-sm text-center">
          {error}
        </div>
      )}
    </div>
  );
}
