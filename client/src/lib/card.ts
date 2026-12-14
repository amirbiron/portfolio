/**
 * כרטיס הביקור הדיגיטלי. הוא עמוד HTML עצמאי (client/card.html) ולא עמוד של אפליקציית React: קובץ אחד של כ-45KB
 * שנפתח מהר בטלפון, מקוד QR או מקישור בווטסאפ, בלי לטעון את ה-JavaScript של האתר.
 * מכאן נבנים ה-head שלו (page-meta.ts), ומכאן scripts/check-seo.mjs לוקח את התמונה ואת הקובץ שהוא בודק.
 */
export const card = {
  /**
   * הכתובת של הכרטיס. היא מודפסת בקודי QR ונשלחת בקישורים, ולכן לא משנים אותה: scripts/check-seo.mjs
   * בודק אותה ככתובת קבועה.
   */
  path: "/card",
  /**
   * קובץ ה-HTML של הכרטיס, יחסית ל-client/. לא בתוך client/public: משם Vite מעתיק קבצים כמו שהם, בלי ה-head.
   * וגם לא תיקייה בשם card בתוך client/public, גם לא לתמונות: express.static מפנה בקשה לשם של תיקייה
   * לאותה כתובת עם לוכסן בסוף (301), והשרת מפנה את /card/ חזרה ל-/card, כך שהכרטיס נתקע בלולאת הפניות
   * (נבדק מול שרת הייצור). מקור: createRedirectDirectoryListener ב-node_modules/serve-static/index.js (serve-static 1.16.2)
   */
  document: "card.html",
  /** הכותרת של הכרטיס כמו שהיא בקובץ המקורי, בלי שם האתר אחריה: זה שם העסק */
  title: "אוטומציה בקלות",
  description: "פיתוח אוטומציה בהתאמה אישית לעסק שלך",
  /** תמונת השיתוף (og:image): הלוגו של הכרטיס, מתוך client/public */
  image: "/card-logo.png",
};
