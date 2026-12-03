/**
 * כפתור "טען עוד" שמופיע בנייד מתחת לכרטיסים בדף הבית (useMobileReveal), ונעלם כשכל הכרטיסים מוצגים.
 * קרן לייזר מקיפה את הכפתור בלי הפסקה, כדי שייראה מזמין ללחיצה (load-more-laser ב-index.css,
 * לפי laser-border מ-finesse). הפינות מעוגלות כמו במקור (rounded-2xl בחוץ, 14px בפנים), אף שבשאר העמוד
 * הפינות ישרות: ככה הוא נראה ככפתור ולא כעוד כרטיס. הרוחב לפי הטקסט, והכפתור במרכז השורה.
 * צבע הלייזר, המסגרת, הגוון והטקסט לפי הצבע של כותרת הסקשן (load-more-button ו-load-more-face ב-index.css).
 */

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type LoadMoreTone = "primary" | "accent" | "destructive";

// שמות מחלקה מלאים, כדי ש-Tailwind ימצא אותם בסריקה
const toneText: Record<LoadMoreTone, string> = {
  primary: "text-primary",
  accent: "text-accent",
  destructive: "text-destructive",
};

export function LoadMoreButton({
  label,
  tone,
  onClick,
}: {
  label: string;
  /** הצבע של כותרת הסקשן */
  tone: LoadMoreTone;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "load-more-button relative mx-auto block w-fit overflow-hidden rounded-2xl p-[2px] outline-none transition-transform focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.98] motion-reduce:active:scale-100",
        toneText[tone]
      )}
      style={{ "--laser-color": `var(--${tone})` } as CSSProperties}
    >
      <span aria-hidden className="load-more-laser" />
      <span
        dir="rtl"
        className="load-more-face relative block whitespace-nowrap rounded-[14px] px-6 py-3 font-mono text-sm font-bold"
      >
        {label}
      </span>
    </button>
  );
}
