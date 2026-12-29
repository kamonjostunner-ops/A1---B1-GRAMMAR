import { jsPDF } from 'jspdf';
import {
  ALL_GRAMMAR_TOPICS,
  GRAMMAR_TOPICS_BY_LEVEL,
  getGrammarLevelMeta,
} from '../data/grammar';
import { AppLanguage } from '../types/exam';
import {
  GrammarLevel,
  GrammarPdfScope,
  GrammarSubtopic,
  GrammarTable,
  GrammarTopic,
  GrammarTrap,
} from '../types/grammar';
import { VocabPack } from '../types/vocabulary';

export interface GrammarPdfResult {
  fileName: string;
  fileSizeFormatted: string;
  pageCount: number;
}

const PAGE_W = 210;
const MARGIN_X = 15;
const USABLE_W = PAGE_W - MARGIN_X * 2; // 180mm
const BOTTOM_Y = 278;

const LEVEL_RGB: Record<GrammarLevel, [number, number, number]> = {
  A1: [5, 150, 105], // emerald-600
  A2: [217, 119, 6], // amber-600
  B1: [225, 29, 72], // rose-600
};

/**
 * Normalizes Unicode symbols not present in built-in Helvetica WinAnsi encoding
 * while preserving German umlauts (ä ö ü Ä Ö Ü ß).
 */
function pdfSafeText(raw: string): string {
  return (raw || '')
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/↔/g, '<->')
    .replace(/≠/g, '!=')
    .replace(/…/g, '...')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/„|“|”/g, '"')
    .replace(/’|‘/g, "'")
    .replace(/–|—|−/g, '-')
    .replace(/·|•/g, '|')
    .replace(/€/g, 'EUR');
}

function drawTricolorBar(doc: jsPDF, y = 8): void {
  const seg = USABLE_W / 3;
  doc.setFillColor(15, 23, 42);
  doc.rect(MARGIN_X, y, seg, 1.8, 'F');
  doc.setFillColor(220, 38, 38);
  doc.rect(MARGIN_X + seg, y, seg, 1.8, 'F');
  doc.setFillColor(245, 158, 11);
  doc.rect(MARGIN_X + seg * 2, y, seg, 1.8, 'F');
}

function drawPageHeaderFooter(
  doc: jsPDF,
  title: string,
  pageNum: number,
  totalPages: number,
  lang: AppLanguage
): void {
  drawTricolorBar(doc, 8);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text(pdfSafeText(title), MARGIN_X, 14.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(100, 116, 139);
  doc.text(
    lang === 'de'
      ? 'German Language Grammar | A1-B1 Lernhandbuch'
      : 'German Language Grammar | A1-B1 Study Handout',
    PAGE_W - MARGIN_X,
    14.5,
    { align: 'right' }
  );

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.25);
  doc.line(MARGIN_X, 16.5, PAGE_W - MARGIN_X, 16.5);

  doc.line(MARGIN_X, 283, PAGE_W - MARGIN_X, 283);
  doc.setFontSize(7.2);
  doc.setTextColor(100, 116, 139);
  doc.text(
    lang === 'de'
      ? 'German Language Grammar (A1-B1) | Druckfertiges A4-Blatt'
      : 'German Language Grammar (A1-B1) | Printable A4 Handout',
    MARGIN_X,
    288
  );
  doc.text(`${lang === 'de' ? 'Seite' : 'Page'} ${pageNum} / ${totalPages}`, PAGE_W - MARGIN_X, 288, {
    align: 'right',
  });
}

function ensureSpace(doc: jsPDF, y: number, needed: number): number {
  if (y + needed > BOTTOM_Y) {
    doc.addPage();
    return 22;
  }
  return y;
}

function drawTable(
  doc: jsPDF,
  table: GrammarTable,
  startY: number,
  lang: AppLanguage
): number {
  const cols = Math.max(1, table.headers.length);
  const colW = USABLE_W / cols;
  let y = ensureSpace(doc, startY, 22);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(30, 41, 59);
  doc.text(pdfSafeText(lang === 'de' ? table.titleDe : table.titleEn), MARGIN_X, y);
  y += 3.2;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  const headerLines = table.headers.map((h) => doc.splitTextToSize(pdfSafeText(h), colW - 4));
  const maxHeaderLines = Math.max(1, ...headerLines.map((l) => l.length));
  const headerH = maxHeaderLines * 3.6 + 3.2;

  y = ensureSpace(doc, y, headerH + 8);
  doc.setFillColor(241, 245, 249);
  doc.rect(MARGIN_X, y, USABLE_W, headerH, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.2);
  doc.rect(MARGIN_X, y, USABLE_W, headerH, 'S');
  doc.setTextColor(15, 23, 42);

  headerLines.forEach((lines, cIdx) => {
    doc.text(lines, MARGIN_X + cIdx * colW + 2, y + 4);
  });
  y += headerH;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.1);
  table.rows.forEach((row, rIdx) => {
    const cellLines = row.map((cell) => doc.splitTextToSize(pdfSafeText(cell), colW - 4));
    const maxLines = Math.max(1, ...cellLines.map((l) => l.length));
    const rowH = maxLines * 3.4 + 2.8;

    y = ensureSpace(doc, y, rowH);
    if (rIdx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(MARGIN_X, y, USABLE_W, rowH, 'F');
    }
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.18);
    doc.rect(MARGIN_X, y, USABLE_W, rowH, 'S');

    doc.setTextColor(30, 41, 59);
    cellLines.forEach((lines, cIdx) => {
      doc.setFont('helvetica', cIdx === 0 ? 'bold' : 'normal');
      doc.text(lines, MARGIN_X + cIdx * colW + 2, y + 3.6);
    });
    y += rowH;
  });

  const caption = lang === 'de' ? table.captionDe : table.captionEn;
  if (caption) {
    const capLines = doc.splitTextToSize(pdfSafeText(caption), USABLE_W);
    y = ensureSpace(doc, y, capLines.length * 3.2 + 2);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(capLines, MARGIN_X, y + 2.8);
    y += capLines.length * 3.2 + 1.5;
  }

  return y + 4;
}

function drawTrapBox(
  doc: jsPDF,
  trap: GrammarTrap,
  startY: number,
  lang: AppLanguage
): number {
  const titleText = pdfSafeText(
    `${lang === 'de' ? 'Prüfungsfalle' : 'Exam Trap'}: ${lang === 'de' ? trap.titleDe : trap.titleEn}`
  );
  const wrongLines = doc.splitTextToSize(pdfSafeText(`X  ${trap.wrong}`), USABLE_W - 8);
  const rightLines = doc.splitTextToSize(pdfSafeText(`OK ${trap.right}`), USABLE_W - 8);
  const explLines = doc.splitTextToSize(
    pdfSafeText(lang === 'de' ? trap.explanationDe : trap.explanationEn),
    USABLE_W - 8
  );
  const boxH = 8 + wrongLines.length * 3.4 + rightLines.length * 3.4 + explLines.length * 3.4 + 4;

  const y = ensureSpace(doc, startY, boxH + 2);
  doc.setFillColor(255, 247, 237);
  doc.setDrawColor(253, 186, 116);
  doc.setLineWidth(0.25);
  doc.rect(MARGIN_X, y, USABLE_W, boxH, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(154, 52, 18);
  doc.text(titleText, MARGIN_X + 4, y + 5);
  let cy = y + 9;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(185, 28, 28);
  doc.text(wrongLines, MARGIN_X + 4, cy);
  cy += wrongLines.length * 3.4 + 0.5;

  doc.setTextColor(4, 120, 87);
  doc.text(rightLines, MARGIN_X + 4, cy);
  cy += rightLines.length * 3.4 + 1;

  doc.setTextColor(51, 65, 85);
  doc.text(explLines, MARGIN_X + 4, cy);

  return y + boxH + 4;
}

function drawPersonalNoteBox(doc: jsPDF, note: string, startY: number, lang: AppLanguage): number {
  const trimmed = note.trim();
  if (!trimmed) return startY;

  const noteLines = doc.splitTextToSize(pdfSafeText(trimmed), USABLE_W - 8);
  const boxH = 10 + noteLines.length * 3.6 + 2;
  const y = ensureSpace(doc, startY, boxH + 2);

  doc.setFillColor(254, 249, 195);
  doc.setDrawColor(250, 204, 21);
  doc.setLineWidth(0.25);
  doc.rect(MARGIN_X, y, USABLE_W, boxH, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(133, 77, 14);
  doc.text(lang === 'de' ? 'Meine Notizen:' : 'My Personal Notes:', MARGIN_X + 4, y + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(51, 65, 85);
  doc.text(noteLines, MARGIN_X + 4, y + 9.2);

  return y + boxH + 4;
}

function drawSubtopicContent(
  doc: jsPDF,
  sub: GrammarSubtopic,
  startY: number,
  lang: AppLanguage,
  personalNote?: string
): number {
  let y = ensureSpace(doc, startY, 18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(pdfSafeText(`${sub.number}  ${lang === 'de' ? sub.titleDe : sub.titleEn}`), MARGIN_X, y);
  y += 1.6;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.25);
  doc.line(MARGIN_X, y, PAGE_W - MARGIN_X, y);
  y += 4.2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  const expLines = doc.splitTextToSize(
    pdfSafeText(lang === 'de' ? sub.explanationDe : sub.explanationEn),
    USABLE_W
  );
  y = ensureSpace(doc, y, expLines.length * 3.6 + 2);
  doc.text(expLines, MARGIN_X, y);
  y += expLines.length * 3.6 + 2.5;

  if (sub.keyPatterns && sub.keyPatterns.length > 0) {
    sub.keyPatterns.forEach((kp) => {
      const kpLines = doc.splitTextToSize(pdfSafeText(`- ${kp}`), USABLE_W - 6);
      y = ensureSpace(doc, y, kpLines.length * 3.5 + 1);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.4);
      doc.setTextColor(30, 58, 138);
      doc.text(kpLines, MARGIN_X + 3, y);
      y += kpLines.length * 3.5 + 0.8;
    });
    y += 1.5;
  }

  if (sub.tables) {
    sub.tables.forEach((tbl) => {
      y = drawTable(doc, tbl, y, lang);
    });
  }

  if (sub.examples.length > 0) {
    y = ensureSpace(doc, y, 10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.setTextColor(51, 65, 85);
    doc.text(lang === 'de' ? 'Beispiele:' : 'Examples:', MARGIN_X, y);
    y += 3.6;
    sub.examples.forEach((ex) => {
      const deLines = doc.splitTextToSize(pdfSafeText(ex.de), USABLE_W - 6);
      const enLines = doc.splitTextToSize(pdfSafeText(ex.en), USABLE_W - 6);
      y = ensureSpace(doc, y, deLines.length * 3.5 + enLines.length * 3.2 + 2);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(15, 23, 42);
      doc.text(deLines, MARGIN_X + 3, y);
      y += deLines.length * 3.5;

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.3);
      doc.setTextColor(100, 116, 139);
      doc.text(enLines, MARGIN_X + 3, y);
      y += enLines.length * 3.2 + 1.8;
    });
    y += 1.5;
  }

  if (personalNote) {
    y = drawPersonalNoteBox(doc, personalNote, y, lang);
  }

  return y;
}

function drawTopicBanner(
  doc: jsPDF,
  level: GrammarLevel,
  badgeCode: string,
  title: string,
  subtitle: string,
  yStart = 22
): number {
  const [r, g, b] = LEVEL_RGB[level];
  doc.setFillColor(15, 23, 42);
  doc.rect(MARGIN_X, yStart, USABLE_W, 18, 'F');
  doc.setFillColor(r, g, b);
  doc.rect(MARGIN_X, yStart, 24, 18, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(255, 255, 255);
  doc.text(pdfSafeText(badgeCode), MARGIN_X + 12, yStart + 10.6, { align: 'center' });

  doc.setFontSize(11.2);
  doc.text(pdfSafeText(title), MARGIN_X + 28, yStart + 7.8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(203, 213, 225);
  doc.text(pdfSafeText(subtitle), MARGIN_X + 28, yStart + 13.5);
  return yStart + 22.5;
}

function drawQuizWithAnswers(doc: jsPDF, topic: GrammarTopic, startY: number, lang: AppLanguage): number {
  let y = startY;
  if (topic.quiz.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.2);
    doc.setTextColor(100, 116, 139);
    doc.text(
      lang === 'de' ? 'Keine Quizfragen vorhanden.' : 'No quiz questions available for this topic.',
      MARGIN_X,
      y
    );
    return y + 8;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(
    lang === 'de' ? 'Übungsaufgaben (Selbsttest)' : 'Practice Quiz Sheet',
    MARGIN_X,
    y
  );
  y += 5;

  topic.quiz.forEach((q, idx) => {
    const qLine = doc.splitTextToSize(
      pdfSafeText(
        `${idx + 1}. ${lang === 'de' ? q.promptDe : q.promptEn}${q.sentence ? `\n   "${q.sentence}"` : ''}`
      ),
      USABLE_W
    );
    const optStr = pdfSafeText(
      q.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('      ')
    );
    const optLines = doc.splitTextToSize(optStr, USABLE_W - 6);
    y = ensureSpace(doc, y, qLine.length * 3.8 + optLines.length * 3.6 + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(30, 41, 59);
    doc.text(qLine, MARGIN_X, y);
    y += qLine.length * 3.8 + 1;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(71, 85, 105);
    doc.text(optLines, MARGIN_X + 4, y);
    y += optLines.length * 3.6 + 4;
  });

  // Detailed Answer Key & Explanations
  y = ensureSpace(doc, y, 22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(6, 95, 70);
  doc.text(
    lang === 'de' ? 'Lösungsschlüssel & Erklärungen' : 'Official Answer Key & Explanations',
    MARGIN_X,
    y
  );
  y += 4;

  topic.quiz.forEach((q, idx) => {
    const ansHeader = pdfSafeText(
      `${idx + 1}. ${String.fromCharCode(65 + q.correctIndex)}) ${q.options[q.correctIndex]}`
    );
    const explLines = doc.splitTextToSize(
      pdfSafeText(lang === 'de' ? q.explanationDe : q.explanationEn),
      USABLE_W - 8
    );
    const boxH = 7.5 + explLines.length * 3.5 + 2.5;
    y = ensureSpace(doc, y, boxH + 2);

    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(110, 231, 183);
    doc.setLineWidth(0.22);
    doc.rect(MARGIN_X, y, USABLE_W, boxH, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(6, 95, 70);
    doc.text(ansHeader, MARGIN_X + 4, y + 4.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(51, 65, 85);
    doc.text(explLines, MARGIN_X + 4, y + 8.6);

    y += boxH + 3;
  });

  return y;
}

function renderTopic(
  doc: jsPDF,
  topic: GrammarTopic,
  lang: AppLanguage,
  isFirstPage: boolean,
  personalNotes?: Record<string, string>
): void {
  if (!isFirstPage) {
    doc.addPage();
  }
  let y = drawTopicBanner(
    doc,
    topic.level,
    `${topic.level}.${topic.topicNumber}`,
    lang === 'de' ? topic.titleDe : topic.titleEn,
    lang === 'de' ? topic.titleEn : topic.titleDe
  );

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);
  const sumLines = doc.splitTextToSize(
    pdfSafeText(lang === 'de' ? topic.summaryDe : topic.summaryEn),
    USABLE_W
  );
  doc.text(sumLines, MARGIN_X, y);
  y += sumLines.length * 3.8 + 4;

  const topicNote = personalNotes?.[topic.id];
  if (topicNote) {
    y = drawPersonalNoteBox(doc, topicNote, y, lang);
  }

  topic.subtopics.forEach((sub) => {
    y = drawSubtopicContent(doc, sub, y, lang, personalNotes?.[`${topic.id}:${sub.number}`]);
  });

  if (topic.examTraps.length > 0) {
    y = ensureSpace(doc, y, 16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(154, 52, 18);
    doc.text(lang === 'de' ? 'Typische Prüfungsfallen' : 'Common Exam Traps', MARGIN_X, y);
    y += 3.5;
    topic.examTraps.forEach((trap) => {
      y = drawTrapBox(doc, trap, y, lang);
    });
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function exportGrammarPdf(
  scope: GrammarPdfScope,
  lang: AppLanguage,
  activeTopic?: GrammarTopic,
  activeSubtopic?: GrammarSubtopic,
  personalNotes?: Record<string, string>
): GrammarPdfResult {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let topics: GrammarTopic[] = [];
  let headerTitle = 'German Grammar A1-B1';
  let fileName = 'German_Grammar_A1-B1_Compendium.pdf';
  let isCoverBooklet = false;

  if (scope === 'SUBTOPIC' && activeTopic && activeSubtopic) {
    headerTitle = `${activeTopic.level} ${activeSubtopic.number} ${lang === 'de' ? activeSubtopic.titleDe : activeSubtopic.titleEn}`;
    const safeSlug = activeSubtopic.titleEn.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    fileName = `Grammar_${activeTopic.level}_${activeSubtopic.number}_${safeSlug}.pdf`;
    let y = drawTopicBanner(
      doc,
      activeTopic.level,
      `${activeTopic.level} ${activeSubtopic.number}`,
      lang === 'de' ? activeSubtopic.titleDe : activeSubtopic.titleEn,
      lang === 'de' ? activeTopic.titleDe : activeTopic.titleEn
    );
    y = drawSubtopicContent(
      doc,
      activeSubtopic,
      y,
      lang,
      personalNotes?.[`${activeTopic.id}:${activeSubtopic.number}`]
    );
    if (activeTopic.examTraps.length > 0) {
      y = ensureSpace(doc, y, 14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(154, 52, 18);
      doc.text(lang === 'de' ? 'Prüfungsfallen zum Thema' : 'Topic Exam Traps', MARGIN_X, y);
      y += 3.5;
      activeTopic.examTraps.forEach((trap) => {
        y = drawTrapBox(doc, trap, y, lang);
      });
    }
  } else if (scope === 'SUBTOPIC_QUIZ' && activeTopic && activeSubtopic) {
    headerTitle = `${activeTopic.level} ${activeSubtopic.number} Quiz & Answers`;
    const safeSlug = activeSubtopic.titleEn.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    fileName = `Grammar_${activeTopic.level}_${activeSubtopic.number}_${safeSlug}_Quiz_Answers.pdf`;
    const y = drawTopicBanner(
      doc,
      activeTopic.level,
      `${activeTopic.level} ${activeSubtopic.number}`,
      `${lang === 'de' ? 'Quiz & Lösungen:' : 'Quiz & Answers:'} ${lang === 'de' ? activeSubtopic.titleDe : activeSubtopic.titleEn}`,
      lang === 'de' ? activeTopic.titleDe : activeTopic.titleEn
    );
    drawQuizWithAnswers(doc, activeTopic, y, lang);
  } else if (scope === 'TOPIC_QUIZ' && activeTopic) {
    headerTitle = `${activeTopic.level}.${activeTopic.topicNumber} Quiz & Answers`;
    const safeSlug = activeTopic.titleEn.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    fileName = `Grammar_${activeTopic.level}_${String(activeTopic.topicNumber).padStart(2, '0')}_${safeSlug}_Quiz_Answers.pdf`;
    const y = drawTopicBanner(
      doc,
      activeTopic.level,
      `${activeTopic.level}.${activeTopic.topicNumber}`,
      `${lang === 'de' ? 'Quiz & Lösungen:' : 'Quiz & Answers:'} ${lang === 'de' ? activeTopic.titleDe : activeTopic.titleEn}`,
      lang === 'de' ? activeTopic.titleEn : activeTopic.titleDe
    );
    drawQuizWithAnswers(doc, activeTopic, y, lang);
  } else if (scope === 'TOPIC' && activeTopic) {
    topics = [activeTopic];
    headerTitle = `${activeTopic.level}.${activeTopic.topicNumber} ${lang === 'de' ? activeTopic.titleDe : activeTopic.titleEn}`;
    const safeSlug = activeTopic.titleEn.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    fileName = `Grammar_${activeTopic.level}_${String(activeTopic.topicNumber).padStart(2, '0')}_${safeSlug}_Notes.pdf`;
    renderTopic(doc, activeTopic, lang, true, personalNotes);
  } else if (scope === 'A1' || scope === 'A2' || scope === 'B1') {
    topics = GRAMMAR_TOPICS_BY_LEVEL[scope];
    const meta = getGrammarLevelMeta(scope);
    headerTitle = lang === 'de' ? meta.titleDe : meta.titleEn;
    fileName = `German_Grammar_Level_${scope}_Handout.pdf`;
    isCoverBooklet = true;
  } else {
    topics = ALL_GRAMMAR_TOPICS;
    headerTitle = lang === 'de' ? 'Deutsch Grammatik Kompendium (A1-B1)' : 'German Grammar Compendium (A1-B1)';
    fileName = 'German_Grammar_A1-B1_Complete_Booklet.pdf';
    isCoverBooklet = true;
  }

  if (isCoverBooklet && topics.length > 1) {
    drawTricolorBar(doc, 10);
    doc.setFillColor(15, 23, 42);
    doc.rect(MARGIN_X, 26, USABLE_W, 56, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(251, 191, 36);
    doc.text('GERMAN LANGUAGE GRAMMAR  |  CEFR A1 - A2 - B1', MARGIN_X + 10, 42);

    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text(
      pdfSafeText(
        scope === 'ALL'
          ? 'German Language Grammar'
          : headerTitle
      ),
      MARGIN_X + 10,
      56
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(203, 213, 225);
    doc.text(
      pdfSafeText(
        lang === 'de'
          ? `${topics.length} Themen | Tabellen | Prüfungsfallen | Beispiele | Notizen`
          : `${topics.length} Topics | Reference Tables | Exam Traps | Bilingual Examples`
      ),
      MARGIN_X + 10,
      68
    );

    let ty = 98;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(lang === 'de' ? 'Inhaltsverzeichnis' : 'Contents Overview', MARGIN_X, ty);
    ty += 6;

    let currentLvl: GrammarLevel | null = null;
    topics.forEach((topic) => {
      if (topic.level !== currentLvl) {
        currentLvl = topic.level;
        const [r, g, b] = LEVEL_RGB[topic.level];
        ty = ensureSpace(doc, ty, 12);
        ty += 2;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(r, g, b);
        const lm = getGrammarLevelMeta(topic.level);
        doc.text(pdfSafeText(lang === 'de' ? lm.titleDe : lm.titleEn), MARGIN_X, ty);
        ty += 4.5;
      }
      ty = ensureSpace(doc, ty, 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(30, 41, 59);
      doc.text(
        pdfSafeText(
          `${topic.level}.${topic.topicNumber}  ${lang === 'de' ? topic.titleDe : topic.titleEn}`
        ),
        MARGIN_X + 4,
        ty
      );
      doc.setTextColor(100, 116, 139);
      doc.text(
        `${topic.subtopics.length} ${lang === 'de' ? 'Unterpunkte' : 'subtopics'}`,
        PAGE_W - MARGIN_X,
        ty,
        { align: 'right' }
      );
      ty += 4.6;
    });

    topics.forEach((topic) => {
      renderTopic(doc, topic, lang, false, personalNotes);
    });
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    if (isCoverBooklet && p === 1) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`${lang === 'de' ? 'Seite' : 'Page'} 1 / ${totalPages}`, PAGE_W - MARGIN_X, 288, {
        align: 'right',
      });
    } else {
      drawPageHeaderFooter(doc, headerTitle, p, totalPages, lang);
    }
  }

  const blob = doc.output('blob');
  doc.save(fileName);

  return {
    fileName,
    fileSizeFormatted: formatBytes(blob.size),
    pageCount: totalPages,
  };
}

export function exportPersonalNotesPdf(
  entries: Array<{ label: string; subtitle: string; level: GrammarLevel; text: string }>,
  lang: AppLanguage
): GrammarPdfResult {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const headerTitle =
    lang === 'de' ? 'Meine Grammatik-Notizen' : 'My Personal Grammar Notes';

  let y = drawTopicBanner(
    doc,
    entries[0]?.level || 'A1',
    'A1-B1',
    headerTitle,
    'German Language Grammar'
  );

  entries.forEach((entry) => {
    const titleLines = doc.splitTextToSize(pdfSafeText(`${entry.level} | ${entry.label}`), USABLE_W - 8);
    const bodyLines = doc.splitTextToSize(pdfSafeText(entry.text), USABLE_W - 8);
    const boxH = 10 + titleLines.length * 3.8 + bodyLines.length * 3.8 + 4;
    y = ensureSpace(doc, y, boxH + 3);

    doc.setFillColor(254, 249, 195);
    doc.setDrawColor(250, 204, 21);
    doc.setLineWidth(0.22);
    doc.rect(MARGIN_X, y, USABLE_W, boxH, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(15, 23, 42);
    doc.text(titleLines, MARGIN_X + 4, y + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(51, 65, 85);
    doc.text(bodyLines, MARGIN_X + 4, y + 6.5 + titleLines.length * 3.8);

    y += boxH + 4;
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawPageHeaderFooter(doc, headerTitle, p, totalPages, lang);
  }

  const fileName = 'German_Language_Grammar_My_Notes.pdf';
  const blob = doc.output('blob');
  doc.save(fileName);

  return {
    fileName,
    fileSizeFormatted: formatBytes(blob.size),
    pageCount: totalPages,
  };
}

export function exportVocabularyPdf(
  packs: VocabPack[],
  levelLabel: string,
  lang: AppLanguage,
  fileSlug?: string
): GrammarPdfResult {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const level: GrammarLevel = packs[0]?.level || 'A1';
  const totalWords = packs.reduce((sum, p) => sum + p.entries.length, 0);
  const headerTitle =
    lang === 'de'
      ? `Wortschatz ${levelLabel} (${totalWords} Einträge)`
      : `Vocabulary ${levelLabel} (${totalWords} entries)`;

  let y = drawTopicBanner(
    doc,
    level,
    level,
    headerTitle,
    lang === 'de'
      ? 'German Language Grammar | Druckfertige Vokabelliste'
      : 'German Language Grammar | Printable Vocabulary Sheet'
  );

  packs.forEach((pack) => {
    y = ensureSpace(doc, y, 24);
    const tbl: GrammarTable = {
      titleEn: `${pack.level}.${pack.packNumber} ${pack.titleEn} (${pack.entries.length} words)`,
      titleDe: `${pack.level}.${pack.packNumber} ${pack.titleDe} (${pack.entries.length} Wörter)`,
      headers:
        lang === 'de'
          ? ['Deutsch', 'Formen / Rang', 'Englisch', 'Beispielsatz']
          : ['German', 'Forms / Rank', 'English', 'Example Sentence'],
      rows: pack.entries.map((entry) => [
        `${entry.article ? `${entry.article} ` : ''}${entry.de}`,
        [
          entry.plural ? `pl. ${entry.plural}` : '',
          entry.verbForms || '',
          entry.pos,
          entry.frequencyRank ? `#${entry.frequencyRank}` : '',
        ]
          .filter(Boolean)
          .join(' | '),
        entry.en,
        entry.regional ? `${entry.exampleDe} [${entry.regional}]` : entry.exampleDe,
      ]),
    };
    y = drawTable(doc, tbl, y, lang);
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawPageHeaderFooter(doc, headerTitle, p, totalPages, lang);
  }

  const safeSlug = (fileSlug || levelLabel).replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
  const fileName = `German_Vocabulary_${safeSlug}.pdf`;
  const blob = doc.output('blob');
  doc.save(fileName);

  return {
    fileName,
    fileSizeFormatted: formatBytes(blob.size),
    pageCount: totalPages,
  };
}


