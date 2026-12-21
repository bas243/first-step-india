import { SAMPLE_QUESTIONS } from '../data/products';
import { SITE_BRAND_LABEL, SITE_CONFIG } from '../config/site';

function escapePdfText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a real, self-contained valid PDF (1.4) in pure TypeScript
 * containing the 5 sample fresher interview questions, answers, and tips.
 */
export function buildSampleQuestionsPdfBlob(): Blob {
  const pagesContent: string[] = [];

  // Page 1: Cover + Questions 1-2
  const makePageStream = (blocks: { text: string; size: number; x: number; y: number; bold?: boolean }[]) => {
    const out: string[] = ['BT'];
    for (const b of blocks) {
      const font = b.bold ? '/F2' : '/F1';
      out.push(`${font} ${b.size} Tf`);
      out.push(`1 0 0 1 ${b.x} ${b.y} Tm`);
      out.push(`(${escapePdfText(b.text)}) Tj`);
    }
    out.push('ET');
    return out.join('\n');
  };

  // Build Page 1 (intro + Q1 + Q2)
  const p1: { text: string; size: number; x: number; y: number; bold?: boolean }[] = [];
  p1.push({ text: `${SITE_BRAND_LABEL.toUpperCase()}  |  FREE SAMPLE PDF`, size: 9, x: 54, y: 742, bold: true });
  p1.push({ text: '5 Sample Interview Questions', size: 22, x: 54, y: 710, bold: true });
  p1.push({ text: 'From the 79+ page Interview Mastery Book (265 Questions)', size: 11, x: 54, y: 688 });

  let y1 = 648;
  SAMPLE_QUESTIONS.slice(0, 2).forEach((q, idx) => {
    p1.push({ text: `0${idx + 1}. ${q.question}`, size: 13, x: 54, y: y1, bold: true });
    y1 -= 20;
    for (const line of wrapText(`Sample answer: ${q.answer}`, 82)) {
      p1.push({ text: line, size: 10, x: 54, y: y1 });
      y1 -= 14;
    }
    y1 -= 6;
    for (const line of wrapText(`Practical tip: ${q.tip}`, 82)) {
      p1.push({ text: line, size: 10, x: 54, y: y1, bold: true });
      y1 -= 14;
    }
    y1 -= 26;
  });
  p1.push({ text: `Page 1 of 2  |  ${SITE_BRAND_LABEL}  |  Full book: 265 questions, 5 frameworks & 14-day plan`, size: 8, x: 54, y: 42 });
  pagesContent.push(makePageStream(p1));

  // Build Page 2 (Q3, Q4, Q5)
  const p2: { text: string; size: number; x: number; y: number; bold?: boolean }[] = [];
  p2.push({ text: `${SITE_BRAND_LABEL.toUpperCase()}  |  FREE SAMPLE PDF (CONTINUED)`, size: 9, x: 54, y: 742, bold: true });
  let y2 = 708;
  SAMPLE_QUESTIONS.slice(2, 5).forEach((q, idx) => {
    p2.push({ text: `0${idx + 3}. ${q.question}`, size: 13, x: 54, y: y2, bold: true });
    y2 -= 18;
    for (const line of wrapText(`Sample answer: ${q.answer}`, 84)) {
      p2.push({ text: line, size: 9.8, x: 54, y: y2 });
      y2 -= 13.5;
    }
    y2 -= 4;
    for (const line of wrapText(`Practical tip: ${q.tip}`, 84)) {
      p2.push({ text: line, size: 9.6, x: 54, y: y2, bold: true });
      y2 -= 13.5;
    }
    y2 -= 20;
  });
  p2.push({ text: `Ready for all 265 questions? Get the complete 79+ page PDF for INR ${SITE_CONFIG.flagshipPriceInr}.`, size: 10.5, x: 54, y: 84, bold: true });
  p2.push({ text: `Page 2 of 2  |  ${SITE_BRAND_LABEL}  |  Personal career preparation copy`, size: 8, x: 54, y: 42 });
  pagesContent.push(makePageStream(p2));

  // Assemble valid PDF objects with exact byte offsets
  const objects: string[] = [];
  // 1: Catalog
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  // 2: Pages
  objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>\nendobj\n');
  // 3: Page 1
  objects.push('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 7 0 R >>\nendobj\n');
  // 4: Page 2
  objects.push('4 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 8 0 R >>\nendobj\n');
  // 5: Helvetica
  objects.push('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
  // 6: Helvetica-Bold
  objects.push('6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');
  // 7: Stream 1
  objects.push(`7 0 obj\n<< /Length ${pagesContent[0].length} >>\nstream\n${pagesContent[0]}\nendstream\nendobj\n`);
  // 8: Stream 2
  objects.push(`8 0 obj\n<< /Length ${pagesContent[1].length} >>\nstream\n${pagesContent[1]}\nendstream\nendobj\n`);

  const header = '%PDF-1.4\n';
  let body = '';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(header.length + body.length);
    body += obj;
  }

  const xrefOffset = header.length + body.length;
  let xref = `xref\n0 ${objects.length + 1}\n`;
  xref += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new Blob([header + body + xref + trailer], { type: 'application/pdf' });
}

export function triggerSamplePdfDownload(): void {
  const blob = buildSampleQuestionsPdfBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${SITE_BRAND_LABEL.toLowerCase().replace(/\s+/g, '-')}-5-sample-questions.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
