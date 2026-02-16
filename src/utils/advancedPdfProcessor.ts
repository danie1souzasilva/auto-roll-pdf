import * as pdfjsLib from 'pdfjs-dist';

export async function processPdfForReading(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const structuralNoise = new Map<string, number>();
  const pages: string[][] = [];

  // ===== EXTRAÇÃO =====
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const viewport = page.getViewport({ scale: 1 });

    const lines: string[] = [];
    const headerZone = viewport.height * 0.85;
    const footerZone = viewport.height * 0.15;

    for (const item of content.items as any[]) {
      const text = item.str.trim();
      if (!text) continue;

      const y = item.transform[5];
      const normalized = normalize(text);

      if (y > headerZone || y < footerZone) {
        structuralNoise.set(
          normalized,
          (structuralNoise.get(normalized) || 0) + 1
        );
      }

      lines.push(text);
    }

    pages.push(lines);
  }

  // ===== FILTRAR RUÍDO =====
  const threshold = pdf.numPages * 0.5;

  const noise = new Set(
    [...structuralNoise.entries()]
      .filter(([text, count]) =>
        count >= threshold ||
        /^\d+$/.test(text) ||
        text.length < 3
      )
      .map(([text]) => text)
  );

  const cleaned = pages.map(page =>
    page.filter(line => !noise.has(normalize(line)))
  );

  // ===== RECONSTRUÇÃO =====
  let text = cleaned
    .map(page => reconstructParagraphs(page))
    .join('\n\n');

  // ===== REMOVER REPETIÇÃO =====
  text = removeDuplicates(text);

  // ===== SEGMENTAÇÃO COGNITIVA =====
  text = cognitiveSegmentation(text);

  return text;
}

function reconstructParagraphs(lines: string[]): string {
  let result = '';
  let buffer = '';

  for (let line of lines) {
    line = line.trim();

    if (buffer.endsWith('-')) {
      buffer = buffer.slice(0, -1) + line;
      continue;
    }

    if (/[.!?:;]$/.test(buffer)) {
      result += buffer + '\n';
      buffer = line;
    } else {
      buffer += ' ' + line;
    }
  }

  return result + buffer;
}

function removeDuplicates(text: string): string {
  const lines = text.split('\n');
  const unique: string[] = [];

  for (const line of lines) {
    if (!unique.some(u => similarity(u, line) > 0.85)) {
      unique.push(line);
    }
  }

  return unique.join('\n');
}

function similarity(a: string, b: string): number {
  if (!a || !b) return 0;

  const setA = new Set(a.split(' '));
  const setB = new Set(b.split(' '));

  const intersection = [...setA].filter(x => setB.has(x));
  return intersection.length / Math.max(setA.size, setB.size);
}

function cognitiveSegmentation(text: string): string {
  const paragraphs = text.split('\n');
  const result: string[] = [];

  for (let p of paragraphs) {
    while (p.length > 400) {
      const split = p.indexOf('.', 250);
      if (split === -1) break;

      result.push(p.slice(0, split + 1));
      p = p.slice(split + 1).trim();
    }

    result.push(p);
  }

  return result.join('\n\n');
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
