"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, FileText, Loader2, FileImage } from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import { extractDocumentContent } from "@/lib/gemini";

// Set worker path to a CDN
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

interface DocumentUploadProps {
  onComplete: (extractedText: string) => void;
}

export default function DocumentUpload({ onComplete }: DocumentUploadProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);

  const processPdf = async (file: File) => {
    try {
      setProgress("Loading PDF...");
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      let fullText = "";
      
      for (let i = 1; i <= pdf.numPages; i++) {
        setProgress(`Processing page ${i} of ${pdf.numPages}...`);
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Could not create canvas context");
        
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        await page.render({ canvasContext: context, canvas: canvas, viewport }).promise;
        
        const base64Data = canvas.toDataURL("image/jpeg", 0.8);
        const base64Image = base64Data.split(",")[1];
        
        setProgress(`Extracting text from page ${i}...`);
        const text = await extractDocumentContent(base64Image, "image/jpeg");
        fullText += text + "\n\n";
      }
      
      onComplete(fullText);
    } catch (err) {
      console.error(err);
      setError("Failed to process PDF. Please try again.");
      setIsProcessing(false);
    }
  };

  const processImage = async (file: File) => {
    try {
      setProgress("Extracting text from image...");
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;
        const base64Image = base64Data.split(",")[1];
        const text = await extractDocumentContent(base64Image, file.type);
        onComplete(text);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setError("Failed to process image. Please try again.");
      setIsProcessing(false);
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setError(null);
    setIsProcessing(true);

    if (file.type === "application/pdf") {
      await processPdf(file);
    } else if (file.type.startsWith("image/")) {
      await processImage(file);
    } else {
      setError("Unsupported file type.");
      setIsProcessing(false);
    }
  }, [onComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/*": [".jpeg", ".jpg", ".png", ".webp"],
    },
    maxFiles: 1,
  });

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow-sm border border-slate-200">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-slate-800 mb-2">Step 2: Upload Document</h2>
        <p className="text-slate-500">Upload a PDF or image of the document you want to convert into your handwriting.</p>
      </div>

      <div
        {...getRootProps()}
        className={`relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors
          ${isDragActive ? "border-indigo-500 bg-indigo-50" : "border-slate-300 hover:border-slate-400 bg-slate-50"}
          ${isProcessing ? "pointer-events-none opacity-70" : ""}
        `}
      >
        <input {...getInputProps()} />
        
        {isProcessing ? (
          <div className="flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            <p className="text-indigo-600 font-medium">{progress || "Processing..."}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="flex space-x-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm">
                <FileImage className="w-8 h-8 text-slate-400" />
              </div>
            </div>
            <div>
              <p className="text-slate-700 font-medium">Drag & drop your document here</p>
              <p className="text-slate-400 text-sm mt-1">or click to browse files (PDF, JPEG, PNG)</p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg text-sm text-center">
          {error}
        </div>
      )}
    </div>
  );
}
