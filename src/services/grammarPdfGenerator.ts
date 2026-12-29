import { jsPDF } from 'jspdf';
import {
  ALL_GRAMMAR_TOPICS,
  GRAMMAR_TOPICS_BY_LEVEL,
  getGrammarLevelMeta,
} from '../data/grammar';
import { AppLanguage, CandidateDetails } from '../types/exam';
import {
  GrammarExamSubmission,
  GrammarLevel,
  GrammarPdfScope,
  GrammarQuizQuestion,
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

function drawSyllabusBox(
  doc: jsPDF,
  heading: string,
  bodyLinesRaw: string[],
  startY: number,
  bg: [number, number, number],
  border: [number, number, number],
  titleColor: [number, number, number]
): number {
  const validLines = bodyLinesRaw.filter((l) => l && l.trim().length > 0);
  if (validLines.length === 0) return startY;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  const wrappedGroups = validLines.map((line) =>
    doc.splitTextToSize(pdfSafeText(line), USABLE_W - 8)
  );
  const totalTextLines = wrappedGroups.reduce((sum, g) => sum + g.length, 0);
  const boxH = 8.5 + totalTextLines * 3.4 + Math.max(0, wrappedGroups.length - 1) * 0.9 + 2;
  const y = ensureSpace(doc, startY, Math.min(boxH + 2, 120));

  doc.setFillColor(bg[0], bg[1], bg[2]);
  doc.setDrawColor(border[0], border[1], border[2]);
  doc.setLineWidth(0.22);
  doc.rect(MARGIN_X, y, USABLE_W, boxH, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(titleColor[0], titleColor[1], titleColor[2]);
  doc.text(pdfSafeText(heading), MARGIN_X + 4, y + 4.9);

  let cy = y + 8.8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  doc.setTextColor(51, 65, 85);
  wrappedGroups.forEach((lines) => {
    doc.text(lines, MARGIN_X + 4, cy);
    cy += lines.length * 3.4 + 0.9;
  });

  return y + boxH + 3.5;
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

  if (sub.syllabusTags && sub.syllabusTags.length > 0) {
    const tagLines = doc.splitTextToSize(
      pdfSafeText(sub.syllabusTags.join(' | ')),
      USABLE_W
    );
    y = ensureSpace(doc, y, tagLines.length * 3 + 1.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(100, 116, 139);
    doc.text(tagLines, MARGIN_X, y);
    y += tagLines.length * 3 + 1.2;
  }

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

  const rulesList = lang === 'de' ? sub.rulesAndExceptionsDe : sub.rulesAndExceptionsEn;
  if (rulesList && rulesList.length > 0) {
    y = drawSyllabusBox(
      doc,
      lang === 'de' ? 'Regeln & Ausnahmen' : 'Rules & Exceptions',
      rulesList.map((r) => `- ${r}`),
      y,
      [241, 245, 249],
      [203, 213, 225],
      [30, 41, 59]
    );
  }

  const compNote = lang === 'de' ? sub.comparisonNoteDe : sub.comparisonNoteEn;
  if (compNote) {
    y = drawSyllabusBox(
      doc,
      lang === 'de' ? 'Vergleich & Abgrenzung' : 'Comparison with Related Forms',
      [compNote],
      y,
      [239, 246, 255],
      [147, 197, 253],
      [30, 64, 175]
    );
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

  if (sub.trap) {
    y = drawTrapBox(doc, sub.trap, y, lang);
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
  const subtitleBase = lang === 'de' ? topic.titleEn : topic.titleDe;
  const metaTail = [topic.cefrSubLevel, topic.syllabusRef].filter(Boolean).join(' | ');
  let y = drawTopicBanner(
    doc,
    topic.level,
    `${topic.level}.${topic.topicNumber}`,
    lang === 'de' ? topic.titleDe : topic.titleEn,
    metaTail ? `${subtitleBase}  (${metaTail})` : subtitleBase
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

  const objectives = lang === 'de' ? topic.learningObjectivesDe : topic.learningObjectivesEn;
  const prereqs = lang === 'de' ? topic.prerequisitesDe : topic.prerequisitesEn;
  if ((objectives && objectives.length > 0) || prereqs) {
    const lines: string[] = [];
    if (prereqs) {
      lines.push(
        `${lang === 'de' ? 'Voraussetzungen' : 'Prerequisites'}: ${prereqs}`
      );
    }
    if (objectives && objectives.length > 0) {
      objectives.forEach((o) => lines.push(`- ${o}`));
    }
    y = drawSyllabusBox(
      doc,
      lang === 'de' ? 'Lernziele & Voraussetzungen' : 'Learning Objectives & Prerequisites',
      lines,
      y,
      [240, 253, 244],
      [134, 239, 172],
      [22, 101, 52]
    );
  }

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

  const comparisonText = lang === 'de' ? topic.comparisonDe : topic.comparisonEn;
  if (comparisonText) {
    y = drawSyllabusBox(
      doc,
      lang === 'de' ? 'Vergleich mit verwandter Grammatik' : 'Comparison with Related Grammar',
      [comparisonText],
      y,
      [239, 246, 255],
      [147, 197, 253],
      [30, 64, 175]
    );
  }

  const practicalList =
    lang === 'de' ? topic.practicalApplicationDe : topic.practicalApplicationEn;
  if (practicalList && practicalList.length > 0) {
    y = drawSyllabusBox(
      doc,
      lang === 'de' ? 'Praktische Anwendung' : 'Practical Application',
      practicalList.map((p) => `- ${p}`),
      y,
      [248, 250, 252],
      [203, 213, 225],
      [30, 41, 59]
    );
  }

  const checklist = lang === 'de' ? topic.revisionChecklistDe : topic.revisionChecklistEn;
  if (checklist && checklist.length > 0) {
    y = drawSyllabusBox(
      doc,
      lang === 'de' ? 'Wiederholungs-Checkliste' : 'Revision Checklist',
      checklist.map((c) => `[ ] ${c}`),
      y,
      [236, 253, 245],
      [110, 231, 183],
      [6, 95, 70]
    );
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

function drawCandidateDetailsBox(
  doc: jsPDF,
  startY: number,
  lang: AppLanguage,
  candidate?: CandidateDetails
): number {
  const boxH = 31;
  const y = ensureSpace(doc, startY, boxH + 4);
  const colW = USABLE_W / 3;
  const rowH = 12;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.28);
  doc.rect(MARGIN_X, y, USABLE_W, boxH, 'FD');

  doc.setFillColor(30, 58, 138);
  doc.rect(MARGIN_X, y, USABLE_W, 6.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.4);
  doc.setTextColor(255, 255, 255);
  doc.text(
    pdfSafeText(
      lang === 'de'
        ? 'ANGABEN ZUR PERSON  |  KANDIDATENDATEN'
        : 'CANDIDATE DETAILS  |  ANGABEN ZUR PERSON'
    ),
    MARGIN_X + 3,
    y + 4.2
  );

  const fields: Array<{ label: string; value: string; col: number; row: number }> = [
    {
      label: lang === 'de' ? 'Nachname / Last Name' : 'Last Name (Nachname)',
      value: candidate?.lastName?.trim() || '',
      col: 0,
      row: 0,
    },
    {
      label: lang === 'de' ? 'Vorname / First Name' : 'First Name (Vorname)',
      value: candidate?.firstName?.trim() || '',
      col: 1,
      row: 0,
    },
    {
      label: lang === 'de' ? 'Teilnehmer-Nr. / ID' : 'Candidate ID (TN-Nr.)',
      value: candidate?.candidateId?.trim() || '',
      col: 2,
      row: 0,
    },
    {
      label: lang === 'de' ? 'Geburtsdatum / DOB' : 'Date of Birth',
      value: candidate?.birthDate?.trim() || '',
      col: 0,
      row: 1,
    },
    {
      label: lang === 'de' ? 'Prüfungszentrum' : 'Exam Center',
      value: candidate?.examCenter?.trim() || '',
      col: 1,
      row: 1,
    },
    {
      label: lang === 'de' ? 'Prüfungsdatum' : 'Exam Date',
      value: candidate?.examDate?.trim() || '',
      col: 2,
      row: 1,
    },
  ];

  fields.forEach((f) => {
    const fx = MARGIN_X + f.col * colW;
    const fy = y + 6.2 + f.row * rowH;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.2);
    doc.rect(fx, fy, colW, rowH, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.1);
    doc.setTextColor(100, 116, 139);
    doc.text(pdfSafeText(f.label.toUpperCase()), fx + 2.4, fy + 3.6);

    if (f.value) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(15, 23, 42);
      const clipped = doc.splitTextToSize(pdfSafeText(f.value), colW - 4.8)[0] || '';
      doc.text(clipped, fx + 2.4, fy + 9.2);
    } else {
      doc.setDrawColor(148, 163, 184);
      doc.setLineWidth(0.18);
      doc.line(fx + 2.4, fy + 9.8, fx + colW - 2.8, fy + 9.8);
    }
  });

  return y + boxH + 5;
}

export function exportGrammarExamPdf(
  topic: GrammarTopic,
  questions: GrammarQuizQuestion[],
  lang: AppLanguage,
  mode: 'EXAM' | 'ANSWERS',
  candidate?: CandidateDetails,
  submission?: GrammarExamSubmission | null
): GrammarPdfResult {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const isVocab = topic.id.startsWith('vocab-');
  const isDe = lang === 'de';
  const codeBadge = isVocab
    ? `${topic.level} V${topic.topicNumber}`
    : `${topic.level}.${topic.topicNumber}`;
  const topicTitle = isDe ? topic.titleDe : topic.titleEn;
  const docKind =
    mode === 'EXAM'
      ? isVocab
        ? isDe
          ? 'Wortschatz-Prüfungsbogen'
          : 'Vocabulary Exam Paper'
        : isDe
          ? 'Grammatik-Prüfungsbogen'
          : 'Grammar Exam Paper'
      : isVocab
        ? isDe
          ? 'Wortschatz-Lösungsschlüssel'
          : 'Vocabulary Answer Key'
        : isDe
          ? 'Grammatik-Lösungsschlüssel'
          : 'Grammar Answer Key';

  const headerTitle = `${codeBadge} ${topicTitle} - ${docKind}`;
  let y = drawTopicBanner(
    doc,
    topic.level,
    codeBadge,
    `${docKind}: ${topicTitle}`,
    `${questions.length} ${isDe ? 'Multiple-Choice-Fragen' : 'Multiple Choice Questions'} | ${
      isDe ? topic.titleEn : topic.titleDe
    }`
  );

  y = drawCandidateDetailsBox(doc, y, lang, candidate);

  if (mode === 'EXAM') {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.6);
    doc.setTextColor(71, 85, 105);
    const instrLines = doc.splitTextToSize(
      pdfSafeText(
        isDe
          ? `Anweisung: Lesen Sie jede Aufgabe sorgfältig und kreuzen Sie jeweils nur eine richtige Antwort (A-D) an. Übertragen Sie Ihre Ergebnisse zum Schluss auf den Antwortbogen am Ende dieses Heftes.`
          : `Instructions: Read each question carefully and mark only ONE correct answer (A-D). Transfer your final answers to the Answer Sheet (Antwortbogen) at the end of this paper.`
      ),
      USABLE_W
    );
    y = ensureSpace(doc, y, instrLines.length * 3.4 + 4);
    doc.text(instrLines, MARGIN_X, y);
    y += instrLines.length * 3.4 + 4;

    questions.forEach((q, idx) => {
      const promptText = pdfSafeText(`${idx + 1}. ${isDe ? q.promptDe : q.promptEn}`);
      const promptLines = doc.splitTextToSize(promptText, USABLE_W - 4);
      const sentLines = q.sentence
        ? doc.splitTextToSize(pdfSafeText(`"${q.sentence}"`), USABLE_W - 10)
        : [];
      const optColW = USABLE_W / 2 - 4;
      const optLineCounts = q.options.map((opt, oi) =>
        doc.splitTextToSize(pdfSafeText(`${String.fromCharCode(65 + oi)}) ${opt}`), optColW - 6)
      );
      const rowsCount = Math.ceil(q.options.length / 2);
      let optsH = 0;
      for (let r = 0; r < rowsCount; r++) {
        const leftLen = optLineCounts[r * 2]?.length || 1;
        const rightLen = optLineCounts[r * 2 + 1]?.length || 1;
        optsH += Math.max(leftLen, rightLen) * 3.5 + 2.4;
      }

      const blockH =
        promptLines.length * 3.6 +
        (sentLines.length > 0 ? sentLines.length * 3.5 + 2.2 : 0) +
        optsH +
        5.5;

      y = ensureSpace(doc, y, blockH);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.1);
      doc.setTextColor(15, 23, 42);
      doc.text(promptLines, MARGIN_X, y);
      y += promptLines.length * 3.6 + 1;

      if (sentLines.length > 0) {
        doc.setFillColor(241, 245, 249);
        const sBoxH = sentLines.length * 3.5 + 2.2;
        doc.rect(MARGIN_X + 3, y - 0.8, USABLE_W - 6, sBoxH, 'F');
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(7.8);
        doc.setTextColor(30, 58, 138);
        doc.text(sentLines, MARGIN_X + 5.5, y + 2.4);
        y += sBoxH + 1.8;
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(51, 65, 85);
      for (let r = 0; r < rowsCount; r++) {
        const leftIdx = r * 2;
        const rightIdx = r * 2 + 1;
        const leftLines = optLineCounts[leftIdx] || [];
        const rightLines = optLineCounts[rightIdx] || [];
        const rowH = Math.max(leftLines.length, rightLines.length) * 3.5 + 2.4;

        // Left option
        doc.setDrawColor(100, 116, 139);
        doc.setLineWidth(0.24);
        doc.rect(MARGIN_X + 3.5, y - 2.3, 2.9, 2.9, 'S');
        doc.text(leftLines, MARGIN_X + 8, y);

        // Right option
        if (rightIdx < q.options.length) {
          const rx = MARGIN_X + USABLE_W / 2 + 1;
          doc.rect(rx, y - 2.3, 2.9, 2.9, 'S');
          doc.text(rightLines, rx + 4.5, y);
        }
        y += rowH;
      }

      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.16);
      doc.line(MARGIN_X, y, PAGE_W - MARGIN_X, y);
      y += 4;
    });

    // Dedicated Antwortbogen (Answer Sheet Grid)
    if (y > 180) {
      doc.addPage();
      y = 22;
    } else {
      y += 4;
    }

    doc.setFillColor(15, 23, 42);
    doc.rect(MARGIN_X, y, USABLE_W, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text(
      pdfSafeText(
        isDe
          ? 'ANTWORTBOGEN (Bitte nur eine Lösung pro Zeile ankreuzen)'
          : 'OFFICIAL ANSWER SHEET / ANTWORTBOGEN (Mark one box per row)'
      ),
      MARGIN_X + 4,
      y + 5.3
    );
    y += 11;

    const cols = 3;
    const perCol = Math.ceil(questions.length / cols);
    const gridColW = USABLE_W / cols;
    const gridRowH = 6.2;

    for (let c = 0; c < cols; c++) {
      const gx = MARGIN_X + c * gridColW;
      doc.setFillColor(241, 245, 249);
      doc.rect(gx, y, gridColW - 2, 5.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.9);
      doc.setTextColor(51, 65, 85);
      doc.text('Nr.', gx + 2, y + 3.8);
      ['A', 'B', 'C', 'D'].forEach((ltr, li) => {
        doc.text(ltr, gx + 15 + li * 10, y + 3.8, { align: 'center' });
      });
    }
    y += 5.5;

    for (let r = 0; r < perCol; r++) {
      y = ensureSpace(doc, y, gridRowH + 2);
      for (let c = 0; c < cols; c++) {
        const qIdx = c * perCol + r;
        if (qIdx >= questions.length) continue;
        const gx = MARGIN_X + c * gridColW;
        if (r % 2 === 1) {
          doc.setFillColor(248, 250, 252);
          doc.rect(gx, y, gridColW - 2, gridRowH, 'F');
        }
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.16);
        doc.rect(gx, y, gridColW - 2, gridRowH, 'S');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.4);
        doc.setTextColor(15, 23, 42);
        doc.text(`${qIdx + 1}.`, gx + 2.4, y + 4.2);

        const maxOpts = Math.min(4, questions[qIdx].options.length);
        for (let oi = 0; oi < maxOpts; oi++) {
          doc.setDrawColor(71, 85, 105);
          doc.setLineWidth(0.24);
          doc.rect(gx + 13.4 + oi * 10, y + 1.5, 3.2, 3.2, 'S');
        }
      }
      y += gridRowH;
    }

    y = ensureSpace(doc, y + 8, 18);
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.25);
    doc.line(MARGIN_X, y + 9, MARGIN_X + 75, y + 9);
    doc.line(PAGE_W - MARGIN_X - 65, y + 9, PAGE_W - MARGIN_X, y + 9);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(
      isDe ? 'Unterschrift Teilnehmer/in' : 'Candidate Signature',
      MARGIN_X,
      y + 13
    );
    doc.text(
      isDe ? 'Punkte / Bewertung (Prüfer/in)' : 'Score / Examiner Sign-off',
      PAGE_W - MARGIN_X - 65,
      y + 13
    );
  } else {
    // ANSWERS mode
    if (submission) {
      const passed = submission.percentage >= 60;
      const boxH = 16;
      y = ensureSpace(doc, y, boxH + 4);
      doc.setFillColor(passed ? 236 : 254, passed ? 253 : 242, passed ? 245 : 242);
      doc.setDrawColor(passed ? 16 : 225, passed ? 185 : 29, passed ? 129 : 72);
      doc.setLineWidth(0.3);
      doc.rect(MARGIN_X, y, USABLE_W, boxH, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(passed ? 6 : 159, passed ? 95 : 18, passed ? 70 : 57);
      doc.text(
        pdfSafeText(
          isDe
            ? `ERGEBNIS: ${submission.correct} / ${submission.total} Punkte (${submission.percentage}%) - ${
                passed ? 'BESTANDEN' : 'NOCHMAL ÜBEN'
              }`
            : `RESULT: ${submission.correct} / ${submission.total} correct (${submission.percentage}%) - ${
                passed ? 'PASSED' : 'NEEDS REVIEW'
              }`
        ),
        MARGIN_X + 4,
        y + 6.8
      );
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.3);
      doc.setTextColor(71, 85, 105);
      const dt = new Date(submission.submittedAt).toLocaleString();
      doc.text(
        pdfSafeText(isDe ? `Abgegeben am: ${dt}` : `Submitted on: ${dt}`),
        MARGIN_X + 4,
        y + 12.2
      );
      y += boxH + 5;
    }

    // Quick Answer Key Grid (5 columns)
    y = ensureSpace(doc, y, 20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(6, 95, 70);
    doc.text(
      isDe ? 'Schnellübersicht Lösungsschlüssel' : 'Quick Answer Key Overview',
      MARGIN_X,
      y
    );
    y += 3.5;

    const kCols = 5;
    const kColW = USABLE_W / kCols;
    const kRowH = 6;
    const kRows = Math.ceil(questions.length / kCols);
    for (let r = 0; r < kRows; r++) {
      y = ensureSpace(doc, y, kRowH);
      for (let c = 0; c < kCols; c++) {
        const idx = r * kCols + c;
        if (idx >= questions.length) continue;
        const q = questions[idx];
        const gx = MARGIN_X + c * kColW;
        const userAns = submission?.answers[q.id];
        const isCorrect = userAns !== undefined && userAns === q.correctIndex;
        if (userAns !== undefined) {
          doc.setFillColor(isCorrect ? 236 : 254, isCorrect ? 253 : 242, isCorrect ? 245 : 242);
        } else {
          doc.setFillColor(248, 250, 252);
        }
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.18);
        doc.rect(gx, y, kColW, kRowH, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.4);
        doc.setTextColor(15, 23, 42);
        const correctLtr = String.fromCharCode(65 + q.correctIndex);
        const suffix =
          userAns !== undefined && !isCorrect
            ? ` (Your: ${String.fromCharCode(65 + userAns)})`
            : '';
        doc.text(pdfSafeText(`${idx + 1}: ${correctLtr}${suffix}`), gx + 2.4, y + 4.1);
      }
      y += kRowH;
    }

    y += 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(15, 23, 42);
    doc.text(
      isDe ? 'Detaillierte Lösungen & Erklärungen' : 'Detailed Solutions & Explanations',
      MARGIN_X,
      y
    );
    y += 4;

    questions.forEach((q, idx) => {
      const correctLetter = String.fromCharCode(65 + q.correctIndex);
      const userAns = submission?.answers[q.id];
      const userMismatch = userAns !== undefined && userAns !== q.correctIndex;
      const headText = pdfSafeText(
        `${idx + 1}. ${isDe ? q.promptDe : q.promptEn}${q.sentence ? ` — "${q.sentence}"` : ''}`
      );
      const headLines = doc.splitTextToSize(headText, USABLE_W - 8);
      const ansLine = pdfSafeText(
        `${isDe ? 'Richtig' : 'Answer'}: ${correctLetter}) ${q.options[q.correctIndex] || ''}${
          userMismatch
            ? `   |   ${isDe ? 'Ihre Wahl' : 'Your answer'}: ${String.fromCharCode(65 + userAns)}) ${
                q.options[userAns] || ''
              }`
            : ''
        }`
      );
      const ansLines = doc.splitTextToSize(ansLine, USABLE_W - 8);
      const explLines = doc.splitTextToSize(
        pdfSafeText(isDe ? q.explanationDe : q.explanationEn),
        USABLE_W - 8
      );
      const boxH =
        6 + headLines.length * 3.4 + ansLines.length * 3.4 + explLines.length * 3.3 + 4;

      y = ensureSpace(doc, y, boxH + 2.5);
      doc.setFillColor(userMismatch ? 255 : 236, userMismatch ? 247 : 253, userMismatch ? 237 : 245);
      doc.setDrawColor(userMismatch ? 253 : 110, userMismatch ? 186 : 231, userMismatch ? 116 : 183);
      doc.setLineWidth(0.2);
      doc.rect(MARGIN_X, y, USABLE_W, boxH, 'FD');

      let cy = y + 4.4;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.4);
      doc.setTextColor(30, 41, 59);
      doc.text(headLines, MARGIN_X + 4, cy);
      cy += headLines.length * 3.4 + 0.8;

      doc.setTextColor(userMismatch ? 154 : 6, userMismatch ? 52 : 95, userMismatch ? 18 : 70);
      doc.text(ansLines, MARGIN_X + 4, cy);
      cy += ansLines.length * 3.4 + 0.8;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.1);
      doc.setTextColor(51, 65, 85);
      doc.text(explLines, MARGIN_X + 4, cy);

      y += boxH + 2.5;
    });
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    drawPageHeaderFooter(doc, headerTitle, p, totalPages, lang);
  }

  const safeSlug = topic.titleEn.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
  const prefix = isVocab ? 'Vocab' : 'Grammar';
  const numStr = String(topic.topicNumber).padStart(2, '0');
  const suffix = mode === 'EXAM' ? 'Exam' : 'Answers';
  const fileName = `${prefix}_${topic.level}_${numStr}_${safeSlug}_${suffix}.pdf`;
  const blob = doc.output('blob');
  doc.save(fileName);

  return {
    fileName,
    fileSizeFormatted: formatBytes(blob.size),
    pageCount: totalPages,
  };
}
