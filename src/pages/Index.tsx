import { useState, useRef, useEffect, useCallback } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { Upload, Play, Pause, RotateCcw, Minus, Plus, FileText, ChevronUp } from "lucide-react";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs`;

const Index = () => {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [isScrolling, setIsScrolling] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [isLoading, setIsLoading] = useState(false);
  const [fontSize, setFontSize] = useState(18);
  const scrollRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const handleFile = useCallback(async (file: File) => {
    if (file.type !== "application/pdf") return;
    setIsLoading(true);
    setFileName(file.name);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item: any) => item.str)
          .join(" ");
        fullText += pageText + "\n\n";
      }
      setText(fullText.trim());
    } catch {
      setText("Erro ao processar o PDF. Tente outro arquivo.");
    }
    setIsLoading(false);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  // Auto-scroll logic
  const scroll = useCallback(
    (timestamp: number) => {
      if (!scrollRef.current) return;
      if (lastTimeRef.current) {
        const delta = timestamp - lastTimeRef.current;
        scrollRef.current.scrollTop += (speed * delta) / 60;
      }
      lastTimeRef.current = timestamp;
      animationRef.current = requestAnimationFrame(scroll);
    },
    [speed]
  );

  useEffect(() => {
    if (isScrolling) {
      lastTimeRef.current = 0;
      animationRef.current = requestAnimationFrame(scroll);
    } else {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    }
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isScrolling, scroll]);

  const resetScroll = () => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
    setIsScrolling(false);
  };

  const adjustSpeed = (delta: number) => {
    setSpeed((s) => Math.max(0.5, Math.min(10, +(s + delta).toFixed(1))));
  };

  const adjustFontSize = (delta: number) => {
    setFontSize((s) => Math.max(12, Math.min(32, s + delta)));
  };

  if (!text && !isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <label
          onDrop={onDrop}
          onDragOver={(e) => e.preventDefault()}
          className="group flex w-full max-w-lg cursor-pointer flex-col items-center gap-6 rounded-2xl border-2 border-dashed border-border bg-card p-12 transition-all hover:border-primary hover:shadow-control animate-fade-in"
        >
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
            <Upload size={36} />
          </div>
          <div className="text-center">
            <h1 className="font-display text-2xl font-bold text-foreground">
              Leitor de PDF
            </h1>
            <p className="mt-2 text-muted-foreground">
              Arraste um PDF aqui ou clique para selecionar
            </p>
          </div>
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={onFileInput}
          />
          <div className="rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground font-display">
            Selecionar arquivo
          </div>
        </label>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-muted border-t-primary" />
          <p className="text-muted-foreground font-display">Processando PDF...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <header className="safe-top flex items-center justify-between border-b border-border bg-control px-4 py-3 shadow-control">
        <div className="flex items-center gap-3">
          <FileText size={20} className="text-primary" />
          <span className="font-display text-sm font-semibold text-foreground truncate max-w-[200px] sm:max-w-xs">
            {fileName}
          </span>
        </div>
        <label className="cursor-pointer rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground font-display hover:bg-secondary/80 transition-colors active:scale-95">
          Novo PDF
          <input type="file" accept="application/pdf" className="hidden" onChange={onFileInput} />
        </label>
      </header>

      {/* Reader */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto scroll-smooth px-4 py-8 sm:px-8"
      >
        <div className="mx-auto max-w-2xl">
          <p
            className="whitespace-pre-wrap leading-relaxed text-reader-text font-reading animate-fade-in reader-selectable"
            style={{ fontSize: `${fontSize}px`, lineHeight: 1.8 }}
          >
            {text}
          </p>
          <div className="h-[50vh]" />
        </div>
      </div>

      {/* Controls */}
      <div className="safe-bottom border-t border-border bg-control px-4 py-3 shadow-control">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
          {/* Font size */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => adjustFontSize(-2)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              title="Diminuir fonte"
            >
              <span className="text-xs font-display font-bold">A-</span>
            </button>
            <button
              onClick={() => adjustFontSize(2)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              title="Aumentar fonte"
            >
              <span className="text-sm font-display font-bold">A+</span>
            </button>
          </div>

          {/* Scroll controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={resetScroll}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              title="Voltar ao início"
            >
              <ChevronUp size={18} />
            </button>
            <button
              onClick={() => adjustSpeed(-0.5)}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              title="Mais devagar"
            >
              <Minus size={16} />
            </button>
            <button
              onClick={() => setIsScrolling(!isScrolling)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md hover:opacity-90 transition-all active:scale-95"
              title={isScrolling ? "Pausar" : "Iniciar auto-scroll"}
            >
              {isScrolling ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              onClick={() => adjustSpeed(0.5)}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              title="Mais rápido"
            >
              <Plus size={16} />
            </button>
            <span className="w-14 text-center text-xs font-display font-semibold text-muted-foreground">
              {speed.toFixed(1)}x
            </span>
          </div>

          {/* Reset */}
          <button
            onClick={resetScroll}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            title="Reiniciar"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Index;
