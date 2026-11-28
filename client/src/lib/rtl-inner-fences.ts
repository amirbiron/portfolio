/**
 * דוגמת קוד בתוך בלוק עברי: מוצגת משמאל לימין, בתוך בלוק שמוצג מימין לשמאל.
 *
 * בלוק עברי (בלי שם שפה, text או markdown, ראו rehype-rtl-code-blocks.ts) מקבל direction: rtl, וזה חל על
 * כל מה שבתוכו. כשבתוכו יש דוגמת קוד עם גדרות משלה, היא מתהפכת: שורת הגדר ```python מוצגת python```,
 * def foo(): מוצג :()def foo, והשורה המוזחת מתחילה משמאל לשורה שמעליה. הכיוון נקבע לפי סוג התוכן ולא לפי
 * האותיות: טקסט ורשימות הולכים עם כיוון הבלוק, וקטע שמתחיל בגדר פנימית של קוד ונגמר בגדר הסוגרת שלה,
 * כולל שתי שורות הגדר, נעטף ב-<span class="rtl-code-ltr" dir="ltr">, ש-blog-styles.css מציג משמאל לימין.
 *
 * זה פורט של אותו מנגנון ב-CodeKeeper (webapp/static/js/utils/rtl-code.js בריפו CodeBot: fenceOpening,
 * closingRun, innerFences, splitNode, wrapTextRanges, wrapInnerFences), עם אותה לוגיקה. הנימוקים שם, בקצרה:
 * 1. גדר מזוהה לפי CommonMark 0.31.2 סעיף 4.5: לפחות שלושה ` או שלוש ~. בגדר של ` ההמשך לא מכיל `.
 *    גדר סוגרת היא שורה שכולה אותו תו, באורך ששווה לפותחת או ארוך ממנה. הזחה לא נבדקת, בכוונה:
 *    דוגמה שנכתבה בתוך פריט ברשימה היא עדיין קוד.
 * 2. גדר פנימית היא קוד, אלא אם היא עונה על שני התנאים שנשאלים על בלוק שלם: שם השפה שלה לא מצהיר על
 *    קוד (isPlainLanguage), והתוכן שלה עברי (hebrewShareAboveThreshold). גדר כזו היא טקסט, ונשארת עם
 *    כיוון הבלוק, וגם בתוכה דוגמת קוד שוב משמאל לימין.
 * 3. סריקה של שורות ותווים, ולא ביטוי רגולרי, ומעבר אחד עם מחסנית של הגדרות הפתוחות: ליניארי באורך הטקסט.
 * 4. העטיפה גוזרת מתוך ה-HTML שכבר נצבע, ולא צובעת מחדש: אלמנט שחוצה גבול מפוצל לשניים עם אותה מחלקה.
 *    textContent נשאר זהה תו בתו.
 *
 * ההבדל מ-CodeKeeper: שם הבלוק הוא code שבתוך pre.rtl-code. כאן Streamdown שם את המחלקה rtl-code על שני
 * ה-div עם data-code-block שעוטפים את ה-pre של Shiki, ויש שני pre כאלה (ערכת צבעים בהירה וכהה). בתוך code
 * של Shiki כל שורה היא span.line, ובין השורות צומת טקסט של "\n", ולכן כל חיתוך בתחילת שורה נופל בין
 * צמתים, ושורה עוברת לעטיפה שלמה.
 */
import { hebrewShareAboveThreshold, letterCounts } from "./hebrew";
import { isPlainLanguage } from "./rehype-rtl-code-blocks";

type Marker = "`" | "~";

interface Opening {
  marker: Marker;
  length: number;
  lang: string;
}

/**
 * האם השורה פותחת גדר, ובאיזו. lang הוא המילה הראשונה שאחרי הסימנים, אחרי trim, כמו שם השפה שבלוק
 * רגיל היה מקבל משורת גדר כזו.
 */
export function fenceOpening(line: string): Opening | null {
  let i = 0;
  while (i < line.length && (line[i] === " " || line[i] === "\t")) i++;
  const marker = line[i];
  if (marker !== "`" && marker !== "~") return null;
  const start = i;
  while (i < line.length && line[i] === marker) i++;
  if (i - start < 3) return null;
  // "``` aa ```" היא קוד בתוך שורה ולא גדר (CommonMark, דוגמה 145). בגדר של ~ מותר ` בהמשך (דוגמה 146)
  if (marker === "`" && line.indexOf("`", i) >= 0) return null;
  const info = line.slice(i).trim();
  const gap = info.search(/\s/);
  return { marker, length: i - start, lang: gap < 0 ? info : info.slice(0, gap) };
}

/**
 * האם השורה יכולה לסגור גדר: שורה שכולה אותו תו, ואחריו רק רווחים או טאבים. היא סוגרת גדר של אותו תו
 * שאורכה לכל היותר length: ```` לא נסגרת ב-``` (דוגמה 124), ושורה עם שם שפה לא סוגרת (דוגמה 147).
 */
export function closingRun(line: string): { marker: Marker; length: number } | null {
  let i = 0;
  while (i < line.length && (line[i] === " " || line[i] === "\t")) i++;
  const marker = line[i];
  if (marker !== "`" && marker !== "~") return null;
  const start = i;
  while (i < line.length && line[i] === marker) i++;
  const length = i - start;
  while (i < line.length && (line[i] === " " || line[i] === "\t")) i++;
  return i === line.length ? { marker, length } : null;
}

interface Fence {
  open: number;
  close: number;
  last: number;
  length: number;
  parent: Fence | null;
  depth: number;
  /** שם השפה של הגדר מצהיר על קוד */
  code: boolean;
  /** הגדר היא טקסט: לא קוד, והתוכן שלה עברי. נקבע בשלב ההחלטה */
  text?: boolean;
}

// המקום של הגדר הראשונה ב-candidates שאורכה לכל היותר length, או candidates.length.
// האורכים שם יורדים ממש, ולכן חיפוש בינארי
function firstClosable(candidates: Fence[], length: number): number {
  let lo = 0;
  let hi = candidates.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (candidates[mid].length <= length) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

export interface Part {
  ltr: boolean;
  /** השורה הראשונה בקטע */
  from: number;
  /** השורה שאחרי הקטע (לא כלולה) */
  to: number;
}

/**
 * מחלקת את הטקסט של בלוק לקטעים רציפים של שורות. קטע ltr הוא דוגמת קוד: מהגדר הפותחת ועד הגדר הסוגרת
 * שלה, כולל שתי שורות הגדר, או עד הסוף כשהגדר לא נסגרה. כל השאר בקטעים שאינם ltr.
 *
 * שתי הכרעות קובעות את הסגירה, כמו ש-markdown-it מפרסר את התוכן של בלוק כמסמך בפני עצמו: שורה שיכולה
 * לסגור כמה גדרות פתוחות סוגרת את החיצונית מביניהן, וגדר פנימית שלא נסגרה עד אז נגמרת בשורה שלפני.
 * בתוך דוגמת קוד לא נפתחות גדרות.
 */
export function innerFences(text: string): Part[] {
  const lines = text.split("\n");
  const n = lines.length;
  // סכומים מצטברים של הספירה, כדי שהבדיקה של כל טווח שורות תהיה חיסור
  const hebrewBefore = [0];
  const lettersBefore = [0];
  for (let k = 0; k < n; k++) {
    const counts = letterCounts(lines[k]);
    hebrewBefore.push(hebrewBefore[k] + counts.hebrew);
    lettersBefore.push(lettersBefore[k] + counts.letters);
  }

  const fences: Fence[] = [];
  const open: Fence[] = [];
  const closable: Record<Marker, Fence[]> = { "`": [], "~": [] };
  for (let i = 0; i < n; i++) {
    if (open.length) {
      const run = closingRun(lines[i]);
      const candidates = run ? closable[run.marker] : null;
      const at = candidates && run ? firstClosable(candidates, run.length) : 0;
      if (candidates && at < candidates.length) {
        const closed = candidates[at];
        for (let k = open.length - 1; k > closed.depth; k--) open[k].last = i - 1;
        closed.close = i;
        closed.last = i;
        open.length = closed.depth;
        (["`", "~"] as const).forEach((m) => {
          const list = closable[m];
          while (list.length && list[list.length - 1].depth >= closed.depth) list.pop();
        });
        continue;
      }
    }
    const parent = open.length ? open[open.length - 1] : null;
    if (parent && parent.code) continue;
    const opening = fenceOpening(lines[i]);
    if (!opening) continue;
    const fence: Fence = {
      open: i,
      close: -1,
      last: n - 1,
      length: opening.length,
      parent,
      depth: open.length,
      code: !isPlainLanguage(opening.lang),
    };
    fences.push(fence);
    open.push(fence);
    const same = closable[opening.marker];
    if (!same.length || opening.length < same[same.length - 1].length) same.push(fence);
  }

  // ההחלטה, לפי סדר הפתיחה: הורה לפני ילדיו. גדר שההורה שלה הוא קוד כבר בתוך קטע ltr, ולא נשאלת
  const parts: Part[] = [];
  let from = 0;
  const take = (ltr: boolean, a: number, b: number) => {
    if (b > a) parts.push({ ltr, from: a, to: b });
  };
  fences.forEach((f) => {
    if (f.parent && !f.parent.text) return;
    const contentEnd = f.close >= 0 ? f.close : f.last + 1;
    f.text =
      !f.code &&
      hebrewShareAboveThreshold(
        hebrewBefore[contentEnd] - hebrewBefore[f.open + 1],
        lettersBefore[contentEnd] - lettersBefore[f.open + 1]
      );
    if (f.text) return;
    take(false, from, f.open);
    take(true, f.open, f.last + 1);
    from = f.last + 1;
  });
  take(false, from, n);
  return parts;
}

export interface TextRange {
  start: number;
  end: number;
}

/**
 * טווחי התווים של הקטעים ה-ltr בטקסט (end לא כלול). הקטע נושא בסופו את ירידת השורה שאחרי הגדר הסוגרת,
 * ולכן הטקסט שמחוצה לו מתחיל בשורה הבאה. ירידת השורה שלפני הגדר הפותחת נשארת בחוץ.
 */
export function innerFenceRanges(text: string): TextRange[] {
  const lineStarts = [0];
  for (let k = 0; k < text.length; k++) {
    if (text.charCodeAt(k) === 10) lineStarts.push(k + 1);
  }
  return innerFences(text)
    .filter((part) => part.ltr)
    .map((part) => ({
      start: lineStarts[part.from],
      end: part.to < lineStarts.length ? lineStarts[part.to] : text.length,
    }));
}

// אורך הטקסט של צומת, כפי שהוא נספר ב-textContent של ההורה. הערת HTML אינה טקסט
function textLength(node: Node): number {
  if (node.nodeType === Node.TEXT_NODE) return (node as Text).data.length;
  if (node.nodeType === Node.ELEMENT_NODE) return node.textContent?.length ?? 0;
  return 0;
}

/**
 * מפצלת צומת לחלקים לפי cuts: מיקומים בטקסט שלו, ממוינים, ממש בתוכו. צומת טקסט נחתך לצמתי טקסט, ואלמנט
 * משוכפל בלי ילדיו לכל חלק, והילדים שלו, מפוצלים באותה דרך, מתחלקים בין השכפולים. בלי cuts הצומת חוזר כמו שהוא.
 */
function splitNode(node: Node, cuts: number[]): Node[] {
  if (!cuts.length) return [node];
  const doc = node.ownerDocument as Document;
  const parts: Node[] = [];
  if (node.nodeType === Node.TEXT_NODE) {
    const data = (node as Text).data;
    let from = 0;
    for (const cut of cuts) {
      parts.push(doc.createTextNode(data.slice(from, cut)));
      from = cut;
    }
    parts.push(doc.createTextNode(data.slice(from)));
    return parts;
  }
  for (let i = 0; i <= cuts.length; i++) parts.push(node.cloneNode(false));
  let seen = 0;
  let k = 0;
  Array.from(node.childNodes).forEach((child) => {
    const len = textLength(child);
    while (k < cuts.length && cuts[k] <= seen) k++;
    const inner: number[] = [];
    for (let j = k; j < cuts.length && cuts[j] < seen + len; j++) inner.push(cuts[j] - seen);
    const segment = k;
    splitNode(child, inner).forEach((part, n) => parts[segment + n].appendChild(part));
    seen += len;
  });
  return parts;
}

/**
 * עוטפת כל טווח ב-ranges (מיקומי תווים ב-textContent של root, ממוינים ולא חופפים) באלמנט ש-makeWrapper(i)
 * מחזיר, כילד ישיר של root. מחזירה כמה עטיפות נוספו. מעבר אחד על הילדים, ליניארי באורך התוכן.
 */
export function wrapTextRanges(root: Node, ranges: TextRange[], makeWrapper: (index: number) => HTMLElement): number {
  if (!ranges.length) return 0;
  const cuts: number[] = [];
  ranges.forEach((r) => cuts.push(r.start, r.end));
  const pieces: { node: Node; start: number; end: number }[] = [];
  let seen = 0;
  let k = 0;
  Array.from(root.childNodes).forEach((child) => {
    const len = textLength(child);
    while (k < cuts.length && cuts[k] <= seen) k++;
    const inner: number[] = [];
    for (let j = k; j < cuts.length && cuts[j] < seen + len; j++) inner.push(cuts[j] - seen);
    const bounds = [seen, ...inner.map((c) => seen + c), seen + len];
    splitNode(child, inner).forEach((part, n) => {
      pieces.push({ node: part, start: bounds[n], end: bounds[n + 1] });
    });
    seen += len;
  });
  const doc = root.ownerDocument as Document;
  const frag = doc.createDocumentFragment();
  const wrappers: HTMLElement[] = [];
  let r = 0;
  pieces.forEach((p) => {
    while (r < ranges.length && ranges[r].end <= p.start) r++;
    const range = ranges[r];
    // חלק באורך אפס (צומת ריק) נכנס רק כשהוא ממש בפנים, ולא כשהוא יושב בדיוק על הגבול
    const inside =
      range &&
      (p.end > p.start
        ? range.start <= p.start && p.end <= range.end
        : range.start < p.start && p.start < range.end);
    if (inside) {
      if (!wrappers[r]) {
        wrappers[r] = makeWrapper(r);
        frag.appendChild(wrappers[r]);
      }
      wrappers[r].appendChild(p.node);
    } else {
      frag.appendChild(p.node);
    }
  });
  while (root.firstChild) root.removeChild(root.firstChild);
  root.appendChild(frag);
  return wrappers.filter(Boolean).length;
}

/** ה-code של כל בלוק עברי (שני ה-pre של Shiki בכל בלוק) */
export const RTL_BLOCK_CODE = "[data-code-block].rtl-code pre code";

/**
 * עוטפת כל דוגמת קוד שבתוך בלוק עברי ב-<span class="rtl-code-ltr" dir="ltr">, ומחזירה כמה קטעים נעטפו.
 * בלוק עברי בלי דוגמה כזו לא משתנה בכלל, ולכן גם לא מפעיל את ה-MutationObserver שוב.
 * בטוחה להרצה חוזרת: בלוק שכבר יש בו עטיפה מדולג. כש-Streamdown מחליף את ה-HTML של הבלוק (צביעה של Shiki),
 * העטיפה נמחקת יחד איתו, והבלוק נעטף שוב בהרצה הבאה.
 */
export function wrapInnerFences(root: ParentNode): number {
  let count = 0;
  root.querySelectorAll<HTMLElement>(RTL_BLOCK_CODE).forEach((code) => {
    if (code.querySelector(".rtl-code-ltr")) return;
    count += wrapTextRanges(code, innerFenceRanges(code.textContent ?? ""), () => {
      const wrapper = document.createElement("span");
      wrapper.className = "rtl-code-ltr";
      wrapper.dir = "ltr";
      return wrapper;
    });
  });
  return count;
}
