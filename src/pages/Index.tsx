import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

export default function Index() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const [text, setText] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(20);
  const [zoom, setZoom] = useState(1);
  const [bgColor, setBgColor] = useState("#fdfdfd");
  const [textColor, setTextColor] = useState("#111111");
  const [font, setFont] = useState("Georgia");
  const [menuOpen, setMenuOpen] = useState(false);

  const fonts = [
    "Georgia",
    "Times New Roman",
    "Garamond",
    "Palatino",
    "Bookman Old Style",
    "Arial",
    "Verdana",
    "Helvetica",
    "Segoe UI",
    "Trebuchet MS",
    "Tahoma",
    "Courier New",
    "Consolas",
    "Lucida Console",
    "Brush Script MT",
    "Lucida Handwriting",
    "Segoe Script",
    "Apple Chancery",
    "URW Chancery L",
    "Comic Sans MS",
    "cursive",
  ];

  async function handleUpload(file: File) {
    const reader = new FileReader();

    reader.onload = async () => {
      const typedArray = new Uint8Array(reader.result as ArrayBuffer);
      const pdf = await pdfjsLib.getDocument(typedArray).promise;

      let fullText = "";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();

        const pageText = content.items.map((item: any) => item.str).join(" ");

        fullText += "\n\n" + pageText;
      }

      const formatted = fullText
        .replace(/\s+/g, " ")
        .replace(/([.!?])\s+/g, "$1\n\n");

      setText(formatted);
    };

    reader.readAsArrayBuffer(file);
  }

  useEffect(() => {
    if (!isPlaying) return;

    const step = (time: number) => {
      if (!containerRef.current) return;

      if (!lastTimeRef.current) lastTimeRef.current = time;

      const delta = time - lastTimeRef.current;
      lastTimeRef.current = time;

      containerRef.current.scrollTop += (speed * delta) / 1000;

      scrollRef.current = requestAnimationFrame(step);
    };

    scrollRef.current = requestAnimationFrame(step);

    return () => {
      if (scrollRef.current) cancelAnimationFrame(scrollRef.current);
      lastTimeRef.current = 0;
    };
  }, [isPlaying, speed]);

  if (!text) {
    return (
      <div style={uploadScreen}>
        <h1>Leitor de PDF</h1>

        <label style={uploadBox}>
          Arraste ou selecione seu PDF
          <input
            type="file"
            accept="application/pdf"
            hidden
            onChange={(e) => {
              if (e.target.files) handleUpload(e.target.files[0]);
            }}
          />
        </label>
      </div>
    );
  }

  return (
    <div style={{ height: "100vh", background: bgColor, color: textColor }}>
      <div ref={containerRef} style={reader}>
        <div
          style={{
            width: "100%",
            maxWidth: "clamp(600px, 65vw, 900px)",
            fontSize: `${18 * zoom}px`,
            lineHeight: 1.9,
            fontFamily: font,
            whiteSpace: "pre-wrap",
          }}
        >
          {text}
        </div>
      </div>

      {!menuOpen && (
        <button style={fab} onClick={() => setMenuOpen(true)}>
          ☰
        </button>
      )}

      {menuOpen && (
        <div style={menu}>
          <button style={closeBtn} onClick={() => setMenuOpen(false)}>
            ✕
          </button>

          <button style={btn} onClick={() => setIsPlaying(!isPlaying)}>
            {isPlaying ? "Pause" : "Play"}
          </button>

          <div style={row}>
            <button
              style={btn}
              onClick={() => setSpeed((s) => Math.max(5, s - 5))}
            >
              −
            </button>
            <span>{speed}px/s</span>
            <button
              style={btn}
              onClick={() => setSpeed((s) => Math.min(300, s + 5))}
            >
              +
            </button>
          </div>

          <div style={row}>
            <button
              style={btn}
              onClick={() => setZoom((z) => Math.max(0.6, z - 0.1))}
            >
              −
            </button>
            <span>Zoom</span>
            <button
              style={btn}
              onClick={() => setZoom((z) => Math.min(3, z + 0.1))}
            >
              +
            </button>
          </div>

          <label style={colorRow}>
            Fundo
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
            />
          </label>

          <label style={colorRow}>
            Texto
            <input
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
            />
          </label>

          <select
            value={font}
            onChange={(e) => setFont(e.target.value)}
            style={fontSelect}
          >
            {fonts.map((f) => (
              <option
                key={f}
                value={f}
                style={{
                  background: "#1a1a1f",
                  color: "#ffffff",
                  fontFamily: f,
                }}
              >
                {f}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

/* ===== ESTILOS ===== */

const uploadScreen: React.CSSProperties = {
  height: "100vh",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  background: "#0f0f12",
  color: "#fff",
  gap: 20,
};

const uploadBox: React.CSSProperties = {
  padding: "18px 32px",
  border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: 16,
  cursor: "pointer",
  backdropFilter: "blur(10px)",
};

const reader: React.CSSProperties = {
  height: "100%",
  overflowY: "auto",
  padding: "60px 20px",
  display: "flex",
  justifyContent: "center",
};

const fab: React.CSSProperties = {
  position: "fixed",
  right: 20,
  bottom: 20,
  width: 56,
  height: 56,
  borderRadius: "50%",
  fontSize: 22,
  border: "none",
  background: "rgba(0,0,0,0.7)",
  color: "#fff",
  cursor: "pointer",
  backdropFilter: "blur(10px)",
  boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
};

const menu: React.CSSProperties = {
  position: "fixed",
  right: 0,
  top: 0,
  height: "100%",
  width: 260,
  background: "rgba(20,20,25,0.85)",
  color: "#fff",
  padding: 18,
  display: "flex",
  flexDirection: "column",
  gap: 14,
  backdropFilter: "blur(16px)",
  boxShadow: "-8px 0 24px rgba(0,0,0,0.25)",
};

const closeBtn: React.CSSProperties = {
  alignSelf: "flex-end",
  background: "transparent",
  border: "none",
  color: "#aaa",
  fontSize: 20,
  cursor: "pointer",
};

const btn: React.CSSProperties = {
  padding: "10px 14px",
  borderRadius: 12,
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(255,255,255,0.06)",
  color: "#fff",
  cursor: "pointer",
  backdropFilter: "blur(8px)",
};

const fontSelect: React.CSSProperties = {
  padding: "10px 14px",
  borderRadius: 12,
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(255,255,255,0.08)",
  color: "#fff",
  cursor: "pointer",
  backdropFilter: "blur(8px)",
  outline: "none",
  fontSize: 14,
};

const row: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 10,
};

const colorRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  fontSize: 14,
};
