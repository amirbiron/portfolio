/**
 * כרטיסי הביקור הדיגיטליים. כל כרטיס הוא עמוד HTML עצמאי (קובץ ב-client/, כמו client/card.html) ולא עמוד של
 * אפליקציית React: HTML של כ-10KB ותמונה אחת, שנפתחים מהר בטלפון, מקוד QR או מקישור בווטסאפ, בלי לטעון את
 * ה-JavaScript של האתר. מכאן נבנים ה-head של כל כרטיס (page-meta.ts), ומכאן scripts/check-seo.mjs לוקח את התמונה
 * ואת הקובץ שהוא בודק.
 */
export interface BusinessCard {
  /**
   * הכתובת של הכרטיס. היא כבר נמצאת אצל אנשים (בקודי QR מודפסים או בקישורים שנשלחו), ולכן לא משנים אותה:
   * scripts/check-seo.mjs בודק אותה ככתובת קבועה, וכרטיס חדש צריך להיכנס גם לרשימה שם (CARDS).
   */
  path: string;
  /**
   * קובץ ה-HTML של הכרטיס, יחסית ל-client/. לא בתוך client/public: משם Vite מעתיק קבצים כמו שהם, בלי ה-head.
   * וגם לא תיקייה בשם של הכתובת (למשל card) בתוך client/public, גם לא לתמונות: express.static מפנה בקשה לשם של
   * תיקייה לאותה כתובת עם לוכסן בסוף (301), והשרת מפנה את /card/ חזרה ל-/card, כך שהכרטיס נתקע בלולאת הפניות
   * (נבדק מול שרת הייצור). מקור: createRedirectDirectoryListener ב-node_modules/serve-static/index.js (serve-static 1.16.2)
   */
  document: string;
  /** כותרת הלשונית והשיתוף, כמו שהיא, בלי שם האתר אחריה */
  title: string;
  description: string;
  /**
   * תמונה מתוך client/public: גם תמונת השיתוף (og:image) וגם התמונה שבתוך הכרטיס, כך שהחלפה של הקובץ מחליפה
   * את שתיהן. WebP, כי ווטסאפ מציג אותו בתצוגה המקדימה (נבדק בשיתוף של עמוד פרויקט), ועד 600KB, לפי
   * https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/
   */
  image: string;
}

/** הכרטיס לבעלי עסקים. הכתובת שלו מיועדת להדפסה בקודי QR */
export const card: BusinessCard = {
  path: "/card",
  document: "card.html",
  // הכותרת כמו שהיא בקובץ המקורי: זה שם העסק
  title: "אוטומציה בקלות",
  description: "פיתוח אוטומציה בהתאמה אישית לעסק שלך",
  image: "/card-logo.webp",
};

/** הכרטיס לבוני no code שמחפשים מפתח לשיתוף פעולה. הקישור אליו נשלח בהודעות ובמודעות */
export const partnersCard: BusinessCard = {
  path: "/card-partners",
  document: "card-partners.html",
  // שונה בכוונה מהכותרת שבתוך הכרטיס ("הפרויקט שלכם / הקוד עליי"), בהחלטת בעל הפרויקט. לא ליישר ביניהן
  title: "הלקוח שלכם, הקוד עליי",
  description: "שיתוף פעולה עם בוני no code, פיתוח מותאם אישית לפי הצורך",
  image: "/card-partners.webp",
};

export const cards: BusinessCard[] = [card, partnersCard];
