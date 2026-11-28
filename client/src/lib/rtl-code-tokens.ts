/**
 * עברית בתוך בלוקי קוד: הערה או מחרוזת שרובה עברית מוצגת מימין לשמאל, בתוך שורת קוד שנשארת משמאל לימין.
 *
 * הבעיה: כל שורה בבלוק קוד היא פסקה משמאל לימין. הערה כמו "// הצורה המינימלית של צומת hast שהתוסף צריך"
 * מתפרקת לשני קטעים עבריים משני צדי המילה hast, והם מסודרים משמאל לימין, כלומר בסדר הקריאה ההפוך.
 * התיקון: הטקסט של ההערה נעטף ב-span עם dir="rtl", שהדפדפן מבודד מהשורה (unicode-bidi: isolate מגיליון
 * הסגנון שלו). ההזחה וסימני ההערה (// # -- /* * <!-- """ ''' בהתחלה, ו-* / --> """ ''' בסוף) נשארים מחוץ
 * לעטיפה: אחרת ההזחה עוברת לצד ימין וההערה נדחפת לקצה השמאלי, ו-<!-- ו---> מתהפכים ונראים שבורים.
 * נמדד על ששת הפוסטים בבלוג: לפני התיקון 10 מתוך 134 קטעים עם עברית נקראו כמו פסקה עברית, אחריו כולם,
 * הקצה השמאלי של אף שורה לא זז, ואף קטע קוד בלי עברית לא זז יותר מפיקסל.
 *
 * למה אחרי הרינדור ולא בזמן הצביעה: Streamdown 1.4.0 קורא ל-Shiki עם שפה וערכת צבעים בלבד, בלי transformers,
 * ואין לו הגדרה שמעבירה אותם (גם לא ב-1.6.11, ולא ב-@streamdown/code של גרסה 2, שמקבל רק themes).
 * לכן העטיפה רצה על ה-DOM, ו-MutationObserver מפעיל אותה שוב בכל פעם ש-Streamdown מכניס HTML חדש:
 * הצביעה של Shiki מגיעה אחרי הרינדור הראשון, ובעמוד Ask AI הודעות נוספות אחרי שהעמוד כבר עלה.
 * React לא דורס את העטיפה ברינדור מחדש: הוא מעדכן את dangerouslySetInnerHTML רק כשה-HTML עצמו משתנה,
 * ואז ה-observer עוטף מחדש.
 */
import { useEffect, type RefObject } from "react";
import { isHebrewMajority } from "./hebrew";
import { wrapInnerFences, wrapTextRanges, type TextRange } from "./rtl-inner-fences";

// הטוקנים של Shiki: כל שורה היא span.line, וכל קטע צבוע בתוכה הוא span עם טקסט בלבד
const TOKENS = "[data-code-block] pre .line > span";
const SPLIT = /^(\s*(?:\/\/+|#+|--|\/\*+|\*|<!--|"""|''')?\s*)([\s\S]*?)(\s*(?:\*\/|-->|"""|''')?\s*)$/;

export function isolateHebrewTokens(root: ParentNode) {
  root.querySelectorAll<HTMLElement>(TOKENS).forEach((token) => {
    // בלוק עברי כבר מוצג כולו מימין לשמאל (rehype-rtl-code-blocks.ts). דוגמת קוד בתוכו מוצגת משמאל לימין
    // (rtl-inner-fences.ts), ובה עברית מתנהגת כמו בכל בלוק קוד אחר
    if (token.closest(".rtl-code") && !token.closest(".rtl-code-ltr")) return;
    const node = token.firstChild;
    // רק טוקן שכולו טקסט אחד. טוקן שכבר נעטף מכיל אלמנט, ולכן הפונקציה בטוחה להרצה חוזרת
    if (token.childNodes.length !== 1 || !node || node.nodeType !== Node.TEXT_NODE) return;
    const text = node.textContent ?? "";
    if (!isHebrewMajority(text)) return;
    const match = SPLIT.exec(text);
    if (!match || !match[2]) return;
    const [, before, body, after] = match;
    const wrap = document.createElement("span");
    wrap.dir = "rtl";
    wrap.textContent = body;
    const parts: Node[] = [];
    if (before) parts.push(document.createTextNode(before));
    parts.push(wrap);
    if (after) parts.push(document.createTextNode(after));
    // הטקסט נשאר זהה תו בתו, ולכן העתקה ידנית מהבלוק מעתיקה בדיוק את המקור
    token.replaceChildren(...parts);
  });
}

/**
 * טווחי הקוד בתוך שורה של Markdown (end לא כלול): רצף של ` שנסגר ברצף הבא באורך זהה בדיוק, כמו ב-CommonMark
 * (סעיף 6.1, Code spans). רצף בלי סוגר הוא טקסט, ולכן שורת גדר כמו ```python לא נחשבת קוד בתוך שורה.
 * מעבר אחד שאוסף את הרצפים, ואז התאמה עם מצביע לכל אורך שרק מתקדם: ליניארי באורך השורה.
 * לא מטופל: ` אחרי \ (escape), שלפי CommonMark אינו פותח קוד. נדיר במקור של מסמך, ולכל היותר מבודד קטע מיותר.
 */
export function inlineCodeRanges(line: string): TextRange[] {
  const runs: { start: number; end: number }[] = [];
  for (let i = 0; i < line.length; ) {
    if (line[i] !== "`") {
      i++;
      continue;
    }
    const start = i;
    while (i < line.length && line[i] === "`") i++;
    runs.push({ start, end: i });
  }
  const byLength = new Map<number, number[]>();
  runs.forEach((run, index) => {
    const len = run.end - run.start;
    const list = byLength.get(len);
    if (list) list.push(index);
    else byLength.set(len, [index]);
  });
  const next = new Map<number, number>();
  const ranges: TextRange[] = [];
  for (let r = 0; r < runs.length; r++) {
    const len = runs[r].end - runs[r].start;
    const list = byLength.get(len)!;
    let p = next.get(len) ?? 0;
    while (p < list.length && list[p] <= r) p++;
    next.set(len, p);
    if (p === list.length) continue;
    const close = list[p];
    ranges.push({ start: runs[r].start, end: runs[close].end });
    // הרצפים שבתוך הקוד הם חלק ממנו
    r = close;
  }
  return ranges;
}

/**
 * קוד בתוך שורה, בבלוק עברי: מקבל dir="auto", כמו קוד בתוך שורה בטקסט של המאמר (rehype-dir-auto.ts).
 *
 * הבעיה: בבלוק עברי כל שורה היא פסקה מימין לשמאל, ובשורה "פסקה עם `--flag` באמצע" המקפים יושבים בין עברית
 * לאות לטינית, מקבלים את הכיוון של הפסקה, ו---flag מוצג flag--. התיקון: הקוד, כולל הגרשיים, נעטף ב-span
 * עם dir="auto". הדפדפן מבודד אותו מהשורה (unicode-bidi: isolate מגיליון הסגנון שלו), והכיוון שלו נקבע לפי
 * האות החזקה הראשונה שבו: --flag משמאל לימין, ו-מדריך-התקנה.md מימין לשמאל, בדיוק כמו בטקסט של המאמר.
 *
 * רק בשורות שמוצגות מימין לשמאל: לא בדוגמת קוד שבתוך בלוק עברי (rtl-code-ltr), שכבר כולה משמאל לימין.
 * בטוחה להרצה חוזרת: שורה שכבר יש בה עטיפה מדולגת, ושורה בלי קוד בתוכה לא משתנה בכלל.
 */
export function isolateInlineCode(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-code-block].rtl-code pre .line").forEach((line) => {
    if (line.closest(".rtl-code-ltr") || line.querySelector(".rtl-inline-code")) return;
    wrapTextRanges(line, inlineCodeRanges(line.textContent ?? ""), () => {
      const wrapper = document.createElement("span");
      wrapper.className = "rtl-inline-code";
      wrapper.dir = "auto";
      return wrapper;
    });
  });
}

/**
 * כל התיקונים של כיוון בתוך בלוקי קוד, אחרי הרינדור. הסדר חשוב: קודם דוגמאות הקוד שבבלוק עברי עוברות
 * לעטיפה משמאל לימין, ורק אחר כך כל אחד משני האחרים יודע איפה הוא פועל: קוד בתוך שורה רק מחוץ לעטיפה,
 * ועברית בתוך טוקן רק בבלוק קוד או בתוך העטיפה.
 */
export function fixCodeDirections(root: ParentNode) {
  wrapInnerFences(root);
  isolateInlineCode(root);
  isolateHebrewTokens(root);
}

/** מפעיל את fixCodeDirections על האלמנט שב-ref, ושוב בכל שינוי בתוכו. */
export function useRtlCodeTokens(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    fixCodeDirections(root);
    // השינויים של fixCodeDirections עצמה מפעילים את ה-observer פעם נוספת, וזו לא מוצאת מה לעטוף
    const observer = new MutationObserver(() => fixCodeDirections(root));
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [ref]);
}
