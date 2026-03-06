"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import HandwritingSetup from "@/components/HandwritingSetup";
import Editor from "@/components/Editor";
import { PenTool } from "lucide-react";
import dynamic from "next/dynamic";

const DocumentUpload = dynamic(() => import("@/components/DocumentUpload"), { ssr: false });

export default function Home() {
  const [step, setStep] = useState<"setup" | "upload" | "editor">("setup");
  const [fontName, setFontName] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string | null>(null);

  const handleSetupComplete = (font: string) => {
    setFontName(font);
    setStep("upload");
  };

  const handleUploadComplete = (text: string) => {
    setExtractedText(text);
    setStep("editor");
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
              <PenTool className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">InkSync</span>
          </div>
          
          <div className="flex items-center gap-4 text-sm font-medium">
            <div className={`flex items-center gap-2 ${step === "setup" ? "text-indigo-600" : "text-slate-400"}`}>
              <span className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs border-current">1</span>
              <span className="hidden sm:inline">Learn</span>
            </div>
            <div className="w-8 h-px bg-slate-200"></div>
            <div className={`flex items-center gap-2 ${step === "upload" ? "text-indigo-600" : "text-slate-400"}`}>
              <span className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs border-current">2</span>
              <span className="hidden sm:inline">Upload</span>
            </div>
            <div className="w-8 h-px bg-slate-200"></div>
            <div className={`flex items-center gap-2 ${step === "editor" ? "text-indigo-600" : "text-slate-400"}`}>
              <span className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs border-current">3</span>
              <span className="hidden sm:inline">Edit</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <AnimatePresence mode="wait">
          {step === "setup" && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="text-center mb-12">
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4">
                  Your Handwriting, <span className="text-indigo-600">Digitized.</span>
                </h1>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                  Upload a sample of your handwriting, and we'll find the perfect digital match. Then, convert any PDF or image document into your own handwriting style.
                </p>
              </div>
              <HandwritingSetup onComplete={handleSetupComplete} />
            </motion.div>
          )}

          {step === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <DocumentUpload onComplete={handleUploadComplete} />
            </motion.div>
          )}

          {step === "editor" && fontName && extractedText && (
            <motion.div
              key="editor"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Editor initialText={extractedText} fontName={fontName} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
