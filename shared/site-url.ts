/**
 * הכתובת המלאה של האתר מתוך VITE_SITE_URL, בנרמול אחד לכל מי שצריך אותה:
 * הבנייה (vitePluginSeo ב-vite.config.ts) כותבת ממנה את הכתובות ב-head, במפת האתר וב-robots.txt,
 * השרת (server/legacy-host-redirect.ts) מפנה אליה מהכתובת הישנה, ו-scripts/check-seo.mjs משווה אליה.
 * כשכולם מנרמלים באותה פונקציה, הכתובת שהבדיקה מצפה לה היא בדיוק הכתובת שהבנייה כתבה.
 *
 * הקובץ נטען גם מתוך vite.config.ts, ולכן אסור לו לייבא שום דבר (גם לא דרך הקיצור @shared).
 */

/** הכתובת המלאה של האתר, בלי / בסוף, או null כשהיא חסרה או אינה כתובת http(s) מלאה */
export function normalizeSiteUrl(raw: string | undefined): string | null {
  let url: URL;
  try {
    url = new URL(raw ?? "");
  } catch {
    // לא כתובת בכלל (חסרה, או בלי פרוטוקול). כל קורא מחליט בעצמו מה עושים במצב כזה
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  return url.href.replace(/\/+$/, "");
}
