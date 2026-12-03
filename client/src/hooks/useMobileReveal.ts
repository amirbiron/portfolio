/**
 * "טען עוד" בנייד: רשימת כרטיסים בדף הבית שמציגה בהתחלה רק חלק, וכל לחיצה מוסיפה עוד כמה.
 * בנייד הכרטיסים בטור אחד, וגלילה מעבר לכל הרשימה ארוכה. במסך רחב יותר כל הכרטיסים מוצגים, כמו קודם.
 *
 * כמה כרטיסים נפתחו נשמר ב-sessionStorage, כמו מיקום הגלילה (useHomeScrollRestoration). בלי זה, מי שפתח
 * כרטיסים, נכנס לפרויקט וחזר, היה מקבל רשימה מכווצת, ומיקום הגלילה ששוחזר היה מצביע על מקום אחר בעמוד.
 */

import { useState, useSyncExternalStore } from "react";

/**
 * המסך הרחב הוא בדיוק md של Tailwind, 48rem (theme.css ב-tailwindcss 4.1.14: --breakpoint-md: 48rem),
 * כלומר מאיפה ש-md:grid-cols-2 מפסיק את הטור האחד. בדיקה ב-rem ולא בפיקסלים, כמו ב-Tailwind,
 * כדי שהגבול יישאר זהה גם כשמשנים את גודל הגופן בדפדפן. "נייד" הוא כל מה שלא עונה על השאילתה.
 */
const WIDE_QUERY = "(min-width: 48rem)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(WIDE_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function getIsNarrow() {
  return !window.matchMedia(WIDE_QUERY).matches;
}

/** דהייה בין כרטיס לכרטיס, כמו ה-delay שהיה לכל כרטיס בדף הבית (idx * 0.1) */
const STAGGER = 0.1;

export function useMobileReveal({
  storageKey,
  total,
  initial,
  step,
}: {
  /** מפתח ב-sessionStorage, ייחודי לכל רשימה */
  storageKey: string;
  /** כמה כרטיסים יש ברשימה */
  total: number;
  /** כמה מוצגים בנייד לפני הלחיצה הראשונה */
  initial: number;
  /** כמה כל לחיצה מוסיפה */
  step: number;
}) {
  // האתר נבנה רק בדפדפן (createRoot ב-main.tsx, בלי רינדור בשרת), ולכן כבר ברינדור הראשון ידוע אם זה נייד:
  // אין רגע שבו כל הכרטיסים מוצגים ואז מתכווצים, ושחזור הגלילה רואה כבר את הגובה הנכון
  const isNarrow = useSyncExternalStore(subscribe, getIsNarrow);

  const [count, setCount] = useState(() => {
    const saved = parseInt(sessionStorage.getItem(storageKey) ?? "", 10);
    return Number.isNaN(saved) ? initial : Math.max(saved, initial);
  });

  const visible = isNarrow ? Math.min(count, total) : total;

  const showMore = () => {
    const next = Math.min(visible + step, total);
    setCount(next);
    sessionStorage.setItem(storageKey, String(next));
  };

  /**
   * השהיית אנימציית הכניסה של כרטיס. במסך רחב כמו קודם, לפי המקום ברשימה. בנייד לפי המקום בתוך
   * הקבוצה שנפתחה: הכרטיסים שנוספו בלחיצה נכנסים מיד אחד אחרי השני, במקום לחכות לפי המקום שלהם ברשימה כולה.
   */
  const delayOf = (idx: number) => {
    if (!isNarrow) return idx * STAGGER;
    const inGroup = idx < initial ? idx : (idx - initial) % step;
    return inGroup * STAGGER;
  };

  return { visible, hasMore: visible < total, showMore, delayOf };
}
