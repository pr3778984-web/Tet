import { jsPDF } from 'jspdf';
import type { PdfExportConfig } from '../types/tet';
import { SUBJECT_MAP } from '../data/syllabus';
import { OPTION_LABELS_GU } from './examEngine';

const PAGE_W = 1240; // A4 at 150 DPI
const PAGE_H = 1754;
const MARGIN_X = 76;
const MARGIN_TOP = 72;
const MARGIN_BOTTOM = 76;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const FONT_FAMILY = '"Noto Sans Gujarati", "Plus Jakarta Sans", sans-serif';

interface PageCanvas {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}

function createPage(): PageCanvas {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not available.');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  ctx.textBaseline = 'top';
  return { canvas, ctx };
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];

  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawFooter(ctx: CanvasRenderingContext2D, pageNum: number, totalPages: number, paperCode: string) {
  ctx.save();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, PAGE_H - 54);
  ctx.lineTo(PAGE_W - MARGIN_X, PAGE_H - 54);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = `500 18px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.fillText(`TET-1 ગુજરાત (GCERT અભ્યાસક્રમ) · ${paperCode}`, MARGIN_X, PAGE_H - 42);

  ctx.textAlign = 'right';
  ctx.fillText(`પાનું ${pageNum} / ${totalPages}`, PAGE_W - MARGIN_X, PAGE_H - 42);
  ctx.restore();
}

function drawExamHeader(ctx: CanvasRenderingContext2D, config: PdfExportConfig): number {
  let y = MARGIN_TOP;

  // Outer header border
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(MARGIN_X, y, CONTENT_W, 186);

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.strokeRect(MARGIN_X + 5, y + 5, CONTENT_W - 10, 176);

  // Top subtitle
  ctx.fillStyle = '#1e3a8a';
  ctx.font = `600 20px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    'ગુજરાત TET-1 (ધોરણ 1 થી 5) — SEB સિલેબસ અને GCERT પાઠ્યપુસ્તક આધારિત કસોટી',
    PAGE_W / 2,
    y + 18
  );

  // Main title
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 30px ${FONT_FAMILY}`;
  ctx.fillText(config.title, PAGE_W / 2, y + 50);

  // Subtitle
  ctx.fillStyle = '#334155';
  ctx.font = `500 20px ${FONT_FAMILY}`;
  const subLines = wrapText(ctx, config.subtitle, CONTENT_W - 48);
  ctx.fillText(subLines[0] || '', PAGE_W / 2, y + 92);

  // Metadata bar
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X + 16, y + 132);
  ctx.lineTo(PAGE_W - MARGIN_X - 16, y + 132);
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = `600 19px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.fillText(`કુલ પ્રશ્નો: ${config.questions.length}`, MARGIN_X + 24, y + 144);
  ctx.textAlign = 'center';
  ctx.fillText(
    `કુલ ગુણ: ${config.questions.length}   |   સમય: ${config.durationMinutes} મિનિટ`,
    PAGE_W / 2,
    y + 144
  );
  ctx.textAlign = 'right';
  ctx.fillText(`કોડ: ${config.paperCode}`, PAGE_W - MARGIN_X - 24, y + 144);

  y += 206;

  // Candidate row
  ctx.fillStyle = '#334155';
  ctx.font = `500 19px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.fillText(
    'ઉમેદવારનું નામ: ______________________________    તારીખ: ____________    ગુણ: _____ / ' +
      config.questions.length,
    MARGIN_X,
    y
  );

  y += 38;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, y);
  ctx.lineTo(PAGE_W - MARGIN_X, y);
  ctx.stroke();

  return y + 24;
}

function drawOmrPages(pages: PageCanvas[], config: PdfExportConfig) {
  const total = config.questions.length;
  const rowsPerCol = 25;
  const colsPerPage = 3;
  const questionsPerPage = rowsPerCol * colsPerPage;
  const totalOmrPages = Math.ceil(total / questionsPerPage);

  for (let p = 0; p < totalOmrPages; p++) {
    const page = createPage();
    const { ctx } = page;
    pages.push(page);

    let y = MARGIN_TOP;
    ctx.fillStyle = '#0f172a';
    ctx.font = `700 28px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText(`OMR જવાબપત્રક — ${config.title}`, PAGE_W / 2, y);
    y += 42;

    ctx.fillStyle = '#475569';
    ctx.font = `500 19px ${FONT_FAMILY}`;
    ctx.fillText('સાચા વિકલ્પનું વર્તુળ કાળી કે વાદળી બોલપેનથી સંપૂર્ણ ઘાટું કરો.', PAGE_W / 2, y);
    y += 42;

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(MARGIN_X, y);
    ctx.lineTo(PAGE_W - MARGIN_X, y);
    ctx.stroke();
    y += 28;

    const colWidth = CONTENT_W / colsPerPage;
    const startIdx = p * questionsPerPage;

    for (let col = 0; col < colsPerPage; col++) {
      const colX = MARGIN_X + col * colWidth;

      // Column header
      ctx.fillStyle = '#1e3a8a';
      ctx.font = `700 18px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText('ક્રમ', colX + 12, y);
      ['A', 'B', 'C', 'D'].forEach((letter, li) => {
        ctx.textAlign = 'center';
        ctx.fillText(letter, colX + 104 + li * 54, y);
      });

      for (let row = 0; row < rowsPerCol; row++) {
        const qIndex = startIdx + col * rowsPerCol + row;
        if (qIndex >= total) break;

        const rowY = y + 36 + row * 54;
        if (row % 2 === 1) {
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(colX + 4, rowY - 8, colWidth - 22, 46);
        }

        ctx.fillStyle = '#0f172a';
        ctx.font = `600 19px ${FONT_FAMILY}`;
        ctx.textAlign = 'right';
        ctx.fillText(`${qIndex + 1}.`, colX + 58, rowY + 4);

        ['A', 'B', 'C', 'D'].forEach((letter, li) => {
          const cx = colX + 104 + li * 54;
          const cy = rowY + 15;
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(cx, cy, 15, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#64748b';
          ctx.font = `600 15px ${FONT_FAMILY}`;
          ctx.textAlign = 'center';
          ctx.fillText(letter, cx, cy - 8);
        });
      }
    }
  }
}

function drawAnswerKeyPages(pages: PageCanvas[], config: PdfExportConfig) {
  let page = createPage();
  pages.push(page);
  let { ctx } = page;
  let y = MARGIN_TOP;

  ctx.fillStyle = '#0f172a';
  ctx.font = `700 28px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.fillText(`જવાબવહી (Answer Key) — ${config.title}`, PAGE_W / 2, y);
  y += 46;

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, y);
  ctx.lineTo(PAGE_W - MARGIN_X, y);
  ctx.stroke();
  y += 24;

  // Compact 5-column answer grid
  const cols = 5;
  const colW = CONTENT_W / cols;
  const rowH = 38;
  const total = config.questions.length;
  const rowsNeeded = Math.ceil(total / cols);

  for (let r = 0; r < rowsNeeded; r++) {
    if (y + rowH > PAGE_H - MARGIN_BOTTOM) {
      page = createPage();
      pages.push(page);
      ctx = page.ctx;
      y = MARGIN_TOP;
    }

    if (r % 2 === 0) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(MARGIN_X, y - 4, CONTENT_W, rowH);
    }

    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (idx >= total) break;
      const q = config.questions[idx];
      const cellX = MARGIN_X + c * colW + 14;

      ctx.fillStyle = '#0f172a';
      ctx.font = `600 19px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText(`${idx + 1}.`, cellX, y + 6);

      ctx.fillStyle = '#1d4ed8';
      ctx.font = `700 19px ${FONT_FAMILY}`;
      ctx.fillText(OPTION_LABELS_GU[q.correctIndex], cellX + 54, y + 6);
    }
    y += rowH;
  }

  if (!config.includeExplanations) {
    return;
  }

  y += 30;
  if (y + 80 > PAGE_H - MARGIN_BOTTOM) {
    page = createPage();
    pages.push(page);
    ctx = page.ctx;
    y = MARGIN_TOP;
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = `700 24px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.fillText('વિગતવાર સમજૂતી (Explanations)', MARGIN_X, y);
  y += 38;

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(MARGIN_X, y);
  ctx.lineTo(PAGE_W - MARGIN_X, y);
  ctx.stroke();
  y += 20;

  for (let i = 0; i < config.questions.length; i++) {
    const q = config.questions[i];
    ctx.font = `500 19px ${FONT_FAMILY}`;
    const linePrefix = `${i + 1}. ${OPTION_LABELS_GU[q.correctIndex]} ${q.options[q.correctIndex]} — `;
    const fullText = `${linePrefix}${q.explanation}`;
    const lines = wrapText(ctx, fullText, CONTENT_W - 12);
    const blockH = lines.length * 29 + 14;

    if (y + blockH > PAGE_H - MARGIN_BOTTOM) {
      page = createPage();
      pages.push(page);
      ctx = page.ctx;
      y = MARGIN_TOP;
    }

    ctx.fillStyle = '#1e293b';
    ctx.font = `500 19px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    for (const line of lines) {
      ctx.fillText(line, MARGIN_X, y);
      y += 29;
    }
    y += 10;
  }
}

export async function generateAndDownloadTetPdf(
  config: PdfExportConfig
): Promise<{ fileName: string; pageCount: number }> {
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  const pages: PageCanvas[] = [];
  let page = createPage();
  pages.push(page);
  let { ctx } = page;
  let y = drawExamHeader(ctx, config);

  let lastSubjectId: string | null = null;

  for (let i = 0; i < config.questions.length; i++) {
    const q = config.questions[i];

    // Check if we should insert a clean section divider when subjects change (in multi-subject papers)
    const showSubjectBanner =
      lastSubjectId !== q.subjectId &&
      config.questions.some((other) => other.subjectId !== q.subjectId);

    // Pre-calculate question height so we never split a question across pages
    ctx.font = `600 22px ${FONT_FAMILY}`;
    const qLines = wrapText(ctx, `${i + 1}. ${q.question}`, CONTENT_W);

    ctx.font = `500 20px ${FONT_FAMILY}`;
    const halfColW = CONTENT_W / 2 - 26;
    const canTwoCol = q.options.every(
      (opt, idx) => ctx.measureText(`${OPTION_LABELS_GU[idx]} ${opt}`).width <= halfColW
    );

    let optionsHeight = 0;
    const wrappedOpts: string[][] = [];
    if (canTwoCol) {
      optionsHeight = 2 * 34;
    } else {
      for (let oi = 0; oi < q.options.length; oi++) {
        const lines = wrapText(ctx, `${OPTION_LABELS_GU[oi]} ${q.options[oi]}`, CONTENT_W - 28);
        wrappedOpts.push(lines);
        optionsHeight += lines.length * 30 + 4;
      }
    }

    const refHeight = config.includeTextbookRefs ? 24 : 0;
    const bannerHeight = showSubjectBanner ? 48 : 0;
    const totalBlockH = bannerHeight + qLines.length * 32 + refHeight + optionsHeight + 24;

    if (y + totalBlockH > PAGE_H - MARGIN_BOTTOM) {
      page = createPage();
      pages.push(page);
      ctx = page.ctx;
      y = MARGIN_TOP;
    }

    if (showSubjectBanner) {
      lastSubjectId = q.subjectId;
      const subj = SUBJECT_MAP[q.subjectId];
      if (subj) {
        ctx.fillStyle = '#eff6ff';
        ctx.fillRect(MARGIN_X, y, CONTENT_W, 36);
        ctx.strokeStyle = '#bfdbfe';
        ctx.lineWidth = 1;
        ctx.strokeRect(MARGIN_X, y, CONTENT_W, 36);

        ctx.fillStyle = '#1e40af';
        ctx.font = `700 20px ${FONT_FAMILY}`;
        ctx.textAlign = 'left';
        ctx.fillText(`${subj.code}: ${subj.nameGu}`, MARGIN_X + 14, y + 7);
        y += 48;
      }
    }

    // Draw question stem
    ctx.fillStyle = '#0f172a';
    ctx.font = `600 22px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    for (const line of qLines) {
      ctx.fillText(line, MARGIN_X, y);
      y += 32;
    }

    if (config.includeTextbookRefs) {
      ctx.fillStyle = '#64748b';
      ctx.font = `500 16px ${FONT_FAMILY}`;
      ctx.fillText(`સ્રોત: ${q.textbookRef}`, MARGIN_X + 26, y);
      y += 24;
    }

    // Draw options
    ctx.fillStyle = '#1e293b';
    ctx.font = `500 20px ${FONT_FAMILY}`;
    if (canTwoCol) {
      ctx.fillText(`${OPTION_LABELS_GU[0]} ${q.options[0]}`, MARGIN_X + 26, y);
      ctx.fillText(`${OPTION_LABELS_GU[1]} ${q.options[1]}`, MARGIN_X + CONTENT_W / 2 + 12, y);
      y += 34;
      ctx.fillText(`${OPTION_LABELS_GU[2]} ${q.options[2]}`, MARGIN_X + 26, y);
      ctx.fillText(`${OPTION_LABELS_GU[3]} ${q.options[3]}`, MARGIN_X + CONTENT_W / 2 + 12, y);
      y += 34;
    } else {
      for (const optLines of wrappedOpts) {
        for (const line of optLines) {
          ctx.fillText(line, MARGIN_X + 26, y);
          y += 30;
        }
        y += 4;
      }
    }

    y += 14;
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(MARGIN_X, y - 6);
    ctx.lineTo(PAGE_W - MARGIN_X, y - 6);
    ctx.stroke();
  }

  if (config.includeOmrSheet) {
    drawOmrPages(pages, config);
  }

  if (config.includeAnswerKey) {
    drawAnswerKeyPages(pages, config);
  }

  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    drawFooter(p.ctx, idx + 1, totalPages, config.paperCode);
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  pages.forEach((p, idx) => {
    if (idx > 0) {
      pdf.addPage('a4', 'portrait');
    }
    const imgData = p.canvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  });

  const safeSlug = config.paperCode.replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `TET1_Gujarat_${safeSlug}.pdf`;
  pdf.save(fileName);

  return { fileName, pageCount: totalPages };
}
