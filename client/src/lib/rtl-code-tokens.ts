/**
 * עברית בתוך בלוקי קוד: הערה או מחרוזת שרובה עברית מוצגת מימין לשמאל, בתוך שורת קוד שנשארת משמאל לימין.
 *
 * הבעיה: כל שורה בבלוק קוד היא פסקה משמאל לימין. הערה כמו "// הצורה המינימלית של צומת hast שהתוסף צריך"
 * מתפרקת לשני קטעים עבריים משני צדי המילה hast, והם מסודרים משמאל לימין, כלומר בסדר הקריאה ההפוך.
 * התיקון: הטקסט של ההערה נעטף ב-span עם dir="rtl", שהדפדפן מבודד מהשורה (unicode-bidi: isolate מגיליון
 * הסגנון שלו). ההזחה וסימני ההערה (// # -- /* * <!-- """ ''' בהתחלה, ו-* / --> """ ''' בסוף) נשארים מחוץ
 * לעטיפה: אחרת ההזחה עוברת לצד ימין וההערה נדחפת לקצה השמאלי, ו-<!-- ו---> מתהפכים ונראים שבורים.
 * גם סימני התגית שצמודים לטקסט ב-HTML וב-JSX (> או /> לפניו, < או </ אחריו) נשארים בחוץ: Shiki צובע אותם באותו
 * צבע כמו הטקסט ומוציא את שלושתם כקטע אחד, ובתוך העטיפה <b>טקסט</b> מוצג עם /> לפני הטקסט ועם < אחריו.
 * < או > שהם חלק מהערה או ממחרוזת ("// הערך קטן מ <") נשארים בתוך העטיפה, כמו שאר סימני הפיסוק.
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
import { wrapInnerFences } from "./rtl-inner-fences";
import { isolateRtlIslands } from "./rtl-markdown-source";

// הטוקנים של Shiki: כל שורה היא span.line, וכל קטע צבוע בתוכה הוא span עם טקסט בלבד
const TOKENS = "[data-code-block] pre .line > span";
// ההזחה והסימנים שלפני הטקסט, הטקסט, והסימנים שאחריו. אין כאן שני \s* צמודים, בכוונה: איתם הביטוי מנסה כל
// חלוקה של רצף רווחים, ונמדדו 1.6 שניות על הערה אחת עם 400 רווחים באמצע
const SPLIT =
  /^(\s*(?:(?:\/\/+|#+|--|\/\*+|\*|<!--|"""|''')\s*)?)([\s\S]*?)(\s*(?:(?:\*\/|-->|"""|''')\s*)?)$/;

// סוף של תגית בתחילת הקטע (עם ה-} של ערך ב-JSX, כמו x={1}>), ותחילה של תגית בסופו
const TAG_END = /^\s*(?:\}+\s*)?\/?>/;
const TAG_START = /<\/?$/;
// אחרי < או </ באה תגית רק אם התו הבא הוא אות לטינית. אחרת זה סימן רגיל.
// מקור: https://html.spec.whatwg.org/multipage/parsing.html#tag-open-state ו-#end-tag-open-state
const TAG_NAME = /^[a-z]/i;
const INSIDE_TAG = /<\/?[a-z][^<>]*$/i;

/** סימני התגית שבקצוות הקטע, לפי מה שלפניו ואחריו בשורה: Shiki נותן רק צבעים, ולא אומר מה הוא תגית ומה הערה. */
function tagMarks(token: HTMLElement, text: string): [string, string] {
  const beforeTag = TAG_NAME.test(token.nextElementSibling?.textContent ?? "");
  let lineBefore = "";
  for (let el = token.previousElementSibling; el; el = el.previousElementSibling) lineBefore = el.textContent + lineBefore;
  const start = (beforeTag && TAG_START.exec(text)?.[0]) || "";
  const end = ((start || INSIDE_TAG.test(lineBefore)) && TAG_END.exec(text)?.[0]) || "";
  return [end, start];
}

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
    const [tagEnd, tagStart] = tagMarks(token, text);
    const match = SPLIT.exec(text.slice(tagEnd.length, text.length - tagStart.length));
    if (!match || !match[2]) return;
    const body = match[2];
    const before = tagEnd + match[1];
    const after = match[3] + tagStart;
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
 * כל התיקונים של כיוון בתוך בלוקי קוד, אחרי הרינדור. הסדר חשוב: קודם דוגמאות הקוד שבבלוק עברי עוברות
 * לעטיפה משמאל לימין, ורק אחר כך כל אחד משני האחרים יודע איפה הוא פועל: הקטעים שמשמאל לימין במקור של
 * Markdown (תא בטבלה, קוד ונוסחה בתוך שורה, ראו rtl-markdown-source.ts) רק מחוץ לעטיפה, ועברית בתוך טוקן
 * רק בבלוק קוד או בתוך העטיפה.
 */
export function fixCodeDirections(root: ParentNode) {
  wrapInnerFences(root);
  isolateRtlIslands(root);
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
