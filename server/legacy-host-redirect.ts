import type { RequestHandler } from "express";
import { normalizeSiteUrl } from "../shared/site-url";

/**
 * הכתובת שהאתר הוגש בה לפני המעבר לדומיין משלו. גוגל כבר סרק בה עמודים, ולכן היא נשארת פעילה ומפנה
 * לדומיין החדש, ולא מכבים אותה ב-Render: כתובת onrender.com מכובה מחזירה 404 לכל בקשה, והעמודים נעלמים.
 * מקור: https://render.com/docs/custom-domains, סעיף "Disabling your onrender.com subdomain"
 */
export const LEGACY_HOST = "dev-portfolio-clkk.onrender.com";

/**
 * middleware שמפנה בהפניה קבועה (301) כל בקשת GET או HEAD לכתובת הישנה אל אותו נתיב, עם אותה שאילתה,
 * בכתובת האתר שב-VITE_SITE_URL, כדי שגוגל יעביר לכתובת החדשה את מה שכבר נסרק.
 * scripts/check-legacy-redirect.mjs בודק את כל המקרים שכאן מול שרת הייצור.
 *
 * - רק הכתובת הישנה המדויקת, ולא כל onrender.com: ל-PR Previews של Render יש כתובות onrender משלהן,
 *   והפניה לפי תבנית הייתה שולחת אותן לפרודקשן. וגם לא "כל מה שאינו הכתובת הקנונית": scripts/check-seo.mjs
 *   מריץ את השרת על localhost עם כתובת אחרת, והפניה כזו הייתה מפילה אותו.
 * - רק GET ו-HEAD: דפדפן שמקבל 301 על POST שולח במקומו GET, כך שטופס יצירת קשר או צ'אט שעוד פתוחים
 *   בעמוד ישן היו נשברים. בקשות אחרות ממשיכות לשרת כרגיל.
 * - בלי לולאה: כשהמשתנה חסר, לא תקין, או מצביע על הכתובת הישנה עצמה (כמו שהוא מוגדר עד שמעדכנים אותו),
 *   אין הפניה בכלל. אחרת כל בקשה הייתה מפנה לעצמה.
 */
export function legacyHostRedirect(rawSiteUrl: string | undefined): RequestHandler {
  const siteUrl = normalizeSiteUrl(rawSiteUrl);
  // URL מנרמל את שם המארח לאותיות קטנות, כך שגם כתובת שנכתבה באותיות גדולות מזוהה כאן ככתובת הישנה
  const target = siteUrl === null ? null : new URL(siteUrl);
  if (target === null || target.hostname === LEGACY_HOST) {
    console.log(
      `Legacy host redirect is off: VITE_SITE_URL (${JSON.stringify(rawSiteUrl)}) is ` +
        (target === null ? "missing or not a full http(s) address" : `the legacy host ${LEGACY_HOST} itself`)
    );
    return (_req, _res, next) => next();
  }

  // רק ה-origin: הנתיב בכתובת היעד הוא הנתיב של הבקשה, כמו שהוא
  const origin = target.origin;
  console.log(`Legacy host redirect: ${LEGACY_HOST} -> ${origin}`);

  return (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();

    // req.hostname ב-Express 4 נקרא מ-X-Forwarded-Host כש-trust proxy סומך על השרת שלפניו (ב-server/index.ts
    // הוא מוגדר ל-1), ומ-Host כשהכותרת הזו חסרה, בלי הפורט. מקור: node_modules/express/lib/request.js (express 4.21.2).
    // לא מאומת: התיעוד של Render לא אומר באיזו משתי הכותרות המארח המקורי מגיע (נבדק ב-render.com/docs/web-services
    // וב-render.com/docs/custom-domains). req.hostname מכסה את שתיהן, והבדיקה אחרי הדיפלוי היא מה שמאמת.
    // שמות מארח לא תלויים באותיות גדולות או קטנות (RFC 4343), ולכן ההשוואה באותיות קטנות
    if (req.hostname?.toLowerCase() !== LEGACY_HOST) return next();

    // המארח של היעד קבוע ולא נלקח מהבקשה, ולכן ההפניה לא יכולה להוביל לאתר אחר. הנתיב מתחיל ב-/ כמעט תמיד;
    // בקשה בצורה מוחלטת ("GET http://host/x") לא מתחילה בו, והדבקה שלה אחרי ה-origin הייתה יוצרת כתובת שבורה
    if (!req.originalUrl.startsWith("/")) return next();

    // res.redirect מטפל ב-HEAD בלי גוף, ומקודד ב-Location תווים שאינם חוקיים בכתובת (encodeurl), בלי לקודד שוב
    // תווים שכבר מקודדים. מקור: res.redirect ו-res.location ב-node_modules/express/lib/response.js
    res.redirect(301, origin + req.originalUrl);
  };
}
