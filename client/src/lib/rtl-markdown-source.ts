/**
 * מקור של Markdown בבלוק עברי: כל קטע שנכתב משמאל לימין מבודד, והשאר נקרא מימין לשמאל.
 *
 * בבלוק עברי (rehype-rtl-code-blocks.ts) כל שורה היא פסקה מימין לשמאל. סימנים כמו מקף, סוגריים, + ו-$ מקבלים
 * את הכיוון של מה שסביבם, ולכן קטע לטיני בתוך שורה עברית מתהפך: `--flag` מוצג flag--, תא הטבלה C++ מוצג ++C,
 * והנוסחה $E = mc^2$ מוצגת E = mc^2$$. התיקון הוא אותו עיקרון כמו בטקסט של המאמר ובפוסט markdown-rtl-hebrew:
 * העמוד מימין לשמאל, וכל קטע משמאל לימין מוכרז. שלושה סוגי קטעים נעטפים ב-span עם dir, שהדפדפן מבודד מהשורה
 * (unicode-bidi: isolate מגיליון הסגנון שלו):
 *
 * 1. **תא בטבלה** (rtl-table-cell, dir="auto"): כל תא מחליט לבד, לפי האות החזקה הראשונה שבו. כמו dir="auto" על
 *    th ו-td בטקסט של המאמר (rehype-dir-auto.ts), ומסעיף 7 של הפוסט, "טבלאות: כל תא מחליט לבד".
 * 2. **קוד בתוך שורה** (rtl-inline-code, dir="auto"): כמו קוד בתוך שורה בטקסט של המאמר. --flag משמאל לימין,
 *    ו-מדריך-התקנה.md מימין לשמאל.
 * 3. **נוסחה בתוך שורה** (rtl-inline-math, dir="ltr"): נוסחה תמיד משמאל לימין, כמו העטיפה של CodeKeeper
 *    (md-math-plugin.js בריפו CodeBot) ומסעיף 8 של הפוסט.
 *
 * קוד או נוסחה בתוך תא נעטפים בתוך העטיפה של התא. כך התא מחליט על הכיוון שלו בלי הקוד: הדפדפן מדלג על צאצא עם
 * dir משלו, ותא כמו "`foo()` מחזיר ערך" נשאר מימין לשמאל, כמו בטבלה של המאמר.
 *
 * מה לא נעטף: שורות של דוגמת קוד בתוך הבלוק (rtl-code-ltr, ראו rtl-inner-fences.ts), שכבר כולן משמאל לימין.
 * הטקסט של הבלוק נשאר זהה תו בתו (wrapTextRanges גוזרת מתוך ה-HTML הצבוע).
 */
import { fenceOpening, RTL_BLOCK_CODE, wrapTextRanges, type TextRange } from "./rtl-inner-fences";

// ─── טבלאות ──────────────────────────────────────────────────────────────

/**
 * התאים של שורה בטבלה: לכל תא, הטווח של התוכן שלו בלי הרווחים שמסביב (ריק כשהתא ריק).
 * התאים מופרדים ב-| שאינו אחרי \. כמו ב-micromark-extension-gfm-table 2.1.1 (bodyRowEscape ב-dev/lib/syntax.js),
 * \ מכסה רק את | ואת \ עצמו. | בקצה השורה הוא גבול ולא תא: "| a | b |" ו-"a | b" הם שני תאים.
 */
export function splitRow(line: string): TextRange[] {
  const bars: number[] = [];
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === "\\" && (line[i + 1] === "\\" || line[i + 1] === "|")) {
      i++;
      continue;
    }
    if (c === "|") bars.push(i);
  }
  const bounds = [-1, ...bars, line.length];
  const cells: TextRange[] = [];
  for (let k = 0; k < bounds.length - 1; k++) cells.push({ start: bounds[k] + 1, end: bounds[k + 1] });
  const blank = (r: TextRange) => !line.slice(r.start, r.end).trim();
  if (bars.length && cells.length && blank(cells[0])) cells.shift();
  if (bars.length && cells.length && blank(cells[cells.length - 1])) cells.pop();
  // התוכן של כל תא, בלי רווחים וטאבים משני הצדדים
  return cells.map(({ start, end }) => {
    while (start < end && (line[start] === " " || line[start] === "\t")) start++;
    while (end > start && (line[end - 1] === " " || line[end - 1] === "\t")) end--;
    return { start, end };
  });
}

// הרוחב של ההזחה בתחילת השורה. טאב נספר כארבעה רווחים, כמו constants.tabSize של micromark
function indentWidth(line: string): number {
  let width = 0;
  for (const c of line) {
    if (c === " ") width++;
    else if (c === "\t") width += 4 - (width % 4);
    else break;
  }
  return width;
}

const DELIMITER_CELL = /^:?-+:?$/;

/**
 * כמה תאים יש בשורת ההפרדה של טבלה, או -1 כשהשורה אינה כזו. לפי micromark-extension-gfm-table 2.1.1
 * (headDelimiterValueBefore עד headDelimiterCellAfter): כל תא הוא מקפים, עם : אופציונלי בכל צד, ובשורה יש לפחות
 * | אחד או : אחד. בלי שניהם, "---" הוא קו מפריד או קו תחתון של כותרת, ולא טבלה. הזחה של ארבעה רווחים היא בלוק קוד.
 */
export function delimiterCells(line: string): number {
  if (indentWidth(line) >= 4) return -1;
  if (!line.includes("|") && !line.includes(":")) return -1;
  const cells = splitRow(line);
  if (!cells.length) return -1;
  return cells.every((c) => DELIMITER_CELL.test(line.slice(c.start, c.end))) ? cells.length : -1;
}

const ATX_HEADING = /^#{1,6}(?:[ \t]|$)/;
const LIST_ITEM = /^(?:[-+*]|\d{1,9}[.)])(?:[ \t]|$)/;
const THEMATIC_BREAK = /^(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/;

/**
 * שורה שלא יכולה להיות שורה בטבלה, וגם עוצרת טבלה פתוחה: שורה ריקה, או שורה שפותחת מבנה אחר. ב-GFM "The table
 * is broken at the first empty line, or beginning of another block-level structure" (הפרק Tables (extension)
 * ב-test/spec.txt של cmark-gfm). המבנים כאן הם אלה של CommonMark שמתחילים בסימן בתחילת השורה: ציטוט, כותרת,
 * גדר, פריט ברשימה וקו מפריד. שורה בלי | אחרי הטבלה היא עדיין שורה בטבלה (הדוגמה עם "bar" באותו פרק).
 */
function startsOtherBlock(line: string): boolean {
  if (!line.trim()) return true;
  if (indentWidth(line) >= 4) return false;
  const s = line.trimStart();
  return (
    s[0] === ">" ||
    ATX_HEADING.test(s) ||
    // כל גדר, גם סוגרת וגם בלי שם שפה: לפחות שלושה ` או ~. רצף קצר יותר, כמו ~ לבד, אינו גדר ונשאר שורה בטבלה
    fenceOpening(line) !== null ||
    LIST_ITEM.test(s) ||
    THEMATIC_BREAK.test(s)
  );
}

/**
 * המספרים של השורות שהן שורות בטבלה: שורת הכותרת ושורות הגוף, בלי שורת ההפרדה. טבלה מתחילה בשורה שאחריה
 * שורת הפרדה עם אותו מספר תאים (micromark בודק size !== sizeB ב-headDelimiterCellAfter), ונמשכת עד השורה
 * שעוצרת אותה (startsOtherBlock). שורה שמסומנת ב-skip (דוגמת קוד שבבלוק) לא נכנסת לטבלה, ועוצרת אותה.
 */
export function tableRowIndices(lines: string[], skip: boolean[] = []): Set<number> {
  const rows = new Set<number>();
  for (let i = 0; i + 1 < lines.length; i++) {
    if (skip[i] || skip[i + 1] || startsOtherBlock(lines[i]) || indentWidth(lines[i]) >= 4) continue;
    const size = delimiterCells(lines[i + 1]);
    if (size < 0 || splitRow(lines[i]).length !== size) continue;
    rows.add(i);
    let j = i + 2;
    while (j < lines.length && !skip[j] && !startsOtherBlock(lines[j])) rows.add(j++);
    i = j - 1;
  }
  return rows;
}

// ─── קוד ונוסחאות בתוך שורה ─────────────────────────────────────────────

export interface Island extends TextRange {
  kind: "code" | "math";
}

const DOLLAR = 0x24;
const BACKSLASH = 0x5c;
const BACKTICK = 0x60;
const OPEN_BRACE = 0x7b;
const CLOSE_BRACE = 0x7d;

// אות לטינית או ספרה. $ שצמוד לאחד מהם מבחוץ הוא חלק ממילה ($5, $set, US$), ולא גבול של נוסחה.
// אותיות עבריות לא כאן בכוונה: ב-$x$ ו-$x$-ים הם נוסחה. מקור: isWordChar ב-md-math-plugin.js של CodeKeeper
function isWordChar(code: number): boolean {
  return (code >= 0x30 && code <= 0x39) || (code >= 0x41 && code <= 0x5a) || (code >= 0x61 && code <= 0x7a);
}

// רווח לפי markdown-it 14.1.0, שעליו נשען md-math-plugin.js: Zs של Unicode ו-\t \n \v \f \r.
// מקור: isWhiteSpace ב-lib/common/utils.mjs של markdown-it (commit 0fe7ccb4)
function isWhiteSpace(code: number): boolean {
  if (code >= 0x2000 && code <= 0x200a) return true;
  return [0x09, 0x0a, 0x0b, 0x0c, 0x0d, 0x20, 0xa0, 0x1680, 0x202f, 0x205f, 0x3000].includes(code);
}

/**
 * אות עברית שאינה בתוך סוגריים מסולסלים: עברית בנוסחה נכתבת בקבוצה (\text{מרחק}), ועברית חשופה בין שני $ היא
 * סימן שזה טקסט ולא נוסחה ($10, ולפעמים 5$). \ מדלג על התו שאחריו. מקור: hasBareHebrew ב-md-math-plugin.js
 */
function hasBareHebrew(src: string, from: number, to: number): boolean {
  let depth = 0;
  for (let pos = from; pos < to; pos++) {
    const ch = src.charCodeAt(pos);
    if (ch === BACKSLASH) {
      pos++;
      continue;
    }
    if (ch === OPEN_BRACE) depth++;
    else if (ch === CLOSE_BRACE) {
      if (depth > 0) depth--;
    } else if (depth === 0 && ch >= 0x0590 && ch <= 0x05ff) return true;
  }
  return false;
}

// המפריד הסוגר: ה-$ הראשון (width 1) או ה-$$ הראשון (width 2), או -1. \ מדלג על התו שאחריו, וגרש הפוך לפני
// הסוגר מחזיר -1: משם מתחיל קוד, והוא לא נבלע בנוסחה. מקור: findCloser ב-md-math-plugin.js
function findCloser(src: string, from: number, width: number): number {
  for (let pos = from; pos < src.length; pos++) {
    const ch = src.charCodeAt(pos);
    if (ch === BACKSLASH) {
      pos++;
      continue;
    }
    if (ch === BACKTICK) return -1;
    if (ch === DOLLAR && (width === 1 || src.charCodeAt(pos + 1) === DOLLAR)) return pos;
  }
  return -1;
}

/**
 * נוסחה שמתחילה ב-start, עם מפריד ברוחב width: המיקום שאחרי המפריד הסוגר, או -1. אותם כללים כמו scanInline
 * ב-md-math-plugin.js של CodeKeeper, שמבוססים על pandoc (tex_math_dollars): אחרי $ הפותח ולפני $ הסוגר אין רווח,
 * הסוגר הוא ה-$ הראשון שאחרי הפותח, $ שצמוד מבחוץ לאות לטינית או לספרה אינו מפריד, $ שאחריו $ אינו סוגר,
 * ואות עברית מחוץ לסוגריים מסולסלים מבטלת את הנוסחה.
 */
function scanMath(src: string, start: number, width: number): number {
  const from = start + width;
  if (start > 0 && isWordChar(src.charCodeAt(start - 1))) return -1;
  if (from >= src.length) return -1;
  if (width === 1 && isWhiteSpace(src.charCodeAt(from))) return -1;
  const close = findCloser(src, from, width);
  if (close < 0) return -1;
  if (width === 1 && isWhiteSpace(src.charCodeAt(close - 1))) return -1;
  if (width === 2 && !src.slice(from, close).trim()) return -1;
  const after = close + width;
  if (after < src.length && isWordChar(src.charCodeAt(after))) return -1;
  if (width === 1 && after < src.length && src.charCodeAt(after) === DOLLAR) return -1;
  if (hasBareHebrew(src, from, close)) return -1;
  return after;
}

/**
 * הקוד והנוסחאות בתוך שורה (או תא), משמאל לימין, בלי חפיפות. סריקה אחת לפי המיקום, כמו בפרסר של Markdown:
 * מה שמתחיל קודם נצרך קודם. \ מכסה את התו שאחריו, ולכן \` ו-\$ אינם פותחים.
 * - **קוד:** רצף של ` שנסגר ברצף הבא באורך זהה בדיוק (CommonMark, סעיף 6.1). רצף בלי סוגר הוא טקסט, ולכן שורת
 *   גדר כמו ```python אינה קוד בתוך שורה.
 * - **נוסחה:** $...$ או $$...$$, לפי scanMath. רצף של שלושה $ ויותר הוא טקסט, כמו ב-md-math-plugin.js.
 * הסוגר של קוד נמצא עם מצביע לכל אורך שרק מתקדם, ולכן הסריקה ליניארית באורך הטקסט.
 */
export function inlineIslands(text: string): Island[] {
  const runStarts = new Map<number, number[]>();
  for (let i = 0; i < text.length; ) {
    if (text[i] !== "`") {
      i++;
      continue;
    }
    const start = i;
    while (i < text.length && text[i] === "`") i++;
    const list = runStarts.get(i - start);
    if (list) list.push(start);
    else runStarts.set(i - start, [start]);
  }
  const next = new Map<number, number>();
  const islands: Island[] = [];
  let pos = 0;
  while (pos < text.length) {
    const c = text[pos];
    if (c === "\\") {
      pos += 2;
      continue;
    }
    if (c === "`") {
      let end = pos;
      while (end < text.length && text[end] === "`") end++;
      const len = end - pos;
      const starts = runStarts.get(len) ?? [];
      let p = next.get(len) ?? 0;
      while (p < starts.length && starts[p] < end) p++;
      next.set(len, p);
      if (p < starts.length) {
        islands.push({ start: pos, end: starts[p] + len, kind: "code" });
        pos = starts[p] + len;
      } else {
        pos = end;
      }
      continue;
    }
    if (c === "$") {
      let run = 1;
      while (text[pos + run] === "$") run++;
      const end = run <= 2 ? scanMath(text, pos, run) : -1;
      if (end >= 0) {
        islands.push({ start: pos, end, kind: "math" });
        pos = end;
      } else {
        pos += run;
      }
      continue;
    }
    pos++;
  }
  return islands;
}

// ─── ההחלה על ה-DOM ─────────────────────────────────────────────────────

// שורה שכבר יש בה עטיפה טופלה, ולא נעטפת פעמיים כשה-MutationObserver מפעיל שוב. שורה בלי קטעים כאלה נסרקת שוב
// בכל הפעלה, אבל לא משתנה, ולכן גם לא מפעילה את ה-observer
const WRAPPED = ".rtl-table-cell, .rtl-inline-code, .rtl-inline-math";

function wrapper(className: string, dir: "auto" | "ltr"): HTMLElement {
  const el = document.createElement("span");
  el.className = className;
  el.dir = dir;
  return el;
}

function wrapIslands(root: HTMLElement) {
  const islands = inlineIslands(root.textContent ?? "");
  wrapTextRanges(root, islands, (i) =>
    islands[i].kind === "math" ? wrapper("rtl-inline-math", "ltr") : wrapper("rtl-inline-code", "auto")
  );
}

/**
 * עוטפת את הקטעים שמשמאל לימין בכל השורות שמוצגות מימין לשמאל בבלוקים העבריים שבתוך root. רצה אחרי
 * wrapInnerFences, כדי לדעת אילו שורות הן דוגמת קוד ומדולגות. בטוחה להרצה חוזרת: שורה שכבר יש בה עטיפה מדולגת.
 * שורה בלי קטעים כאלה לא משתנה בכלל, ולכן לא מפעילה את ה-observer שוב.
 */
export function isolateRtlIslands(root: ParentNode) {
  root.querySelectorAll<HTMLElement>(RTL_BLOCK_CODE).forEach((code) => {
    const lines = Array.from(code.querySelectorAll<HTMLElement>(".line"));
    const texts = lines.map((line) => line.textContent ?? "");
    const skip = lines.map((line) => line.closest(".rtl-code-ltr") !== null);
    const rows = tableRowIndices(texts, skip);
    lines.forEach((line, i) => {
      if (skip[i] || line.querySelector(WRAPPED)) return;
      if (!rows.has(i)) {
        wrapIslands(line);
        return;
      }
      const cells: HTMLElement[] = [];
      wrapTextRanges(
        line,
        splitRow(texts[i]).filter((cell) => cell.end > cell.start),
        () => {
          const cell = wrapper("rtl-table-cell", "auto");
          cells.push(cell);
          return cell;
        }
      );
      cells.forEach(wrapIslands);
    });
  });
}
