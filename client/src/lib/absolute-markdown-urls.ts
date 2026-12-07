/**
 * הופך כתובות יחסיות של קישורים ותמונות ב-Markdown לכתובות מלאות, בשביל הטקסט שכפתור "העתק"
 * בבלוג מעתיק. בתוך האתר "/blog-images/x.png" ו-"/project/codekeeper" עובדים, אבל כשמדביקים
 * את המאמר במקום אחר (צ'אט, עורך, מסמך) אין להם כתובת בסיס, והתמונה והקישור נשברים.
 *
 * הכתובות נמצאות לפי האירועים של micromark, אותו מנתח ש-react-markdown (ודרכו Streamdown)
 * משתמש בו כדי להציג את המאמר: כל יעד של קישור או תמונה מסומן שם כטוקן עם מיקום מדויק בטקסט.
 * לכן מוחלף רק מה שבאמת מוצג כקישור או כתמונה, ודוגמה כמו [x](/y) בתוך בלוק קוד נשארת כמו שהיא.
 * מחליפים רק את הכתובת עצמה, ושאר הטקסט נשאר תו בתו.
 * מקור: fromMarkdown ב-mdast-util-from-markdown (הצירוף parse/preprocess/postprocess), והטוקנים
 * resourceDestinationString ו-definitionDestinationString שהוא קורא מהם את node.url.
 */
import { parse, postprocess, preprocess } from "micromark";

// יעד של קישור או תמונה בתוך השורה ([טקסט](יעד)), ויעד של הגדרה ([תווית]: יעד)
const DESTINATION_TOKENS = new Set(["resourceDestinationString", "definitionDestinationString"]);

// כתובת שמתחילה בסכמה (https:, mailto:) כבר מלאה
const HAS_SCHEME = /^[a-z][a-z\d+.-]*:/i;

export function absolutizeMarkdownUrls(markdown: string, baseUrl: string): string {
  const events = postprocess(parse().document().write(preprocess()(markdown, undefined, true)));

  const ranges: Array<[number, number]> = [];
  for (const [kind, token] of events) {
    if (kind === "enter" && DESTINATION_TOKENS.has(token.type)) {
      ranges.push([token.start.offset, token.end.offset]);
    }
  }

  // מהסוף להתחלה, כדי שהחלפה לא תזיז את המיקומים של הכתובות שלפניה
  ranges.sort((a, b) => b[0] - a[0]);
  let result = markdown;
  for (const [start, end] of ranges) {
    const url = markdown.slice(start, end);
    // כתובת עם \ או & כתובה עם escape של Markdown או עם ישות HTML, ו-new URL היה מפרש אותם
    // אחרת (\ הופך אצלו ל-/). כתובת כזו נשארת כמו שנכתבה, כמו לפני השינוי.
    if (HAS_SCHEME.test(url) || url.includes("\\") || url.includes("&")) continue;
    result = result.slice(0, start) + new URL(url, baseUrl).href + result.slice(end);
  }
  return result;
}
