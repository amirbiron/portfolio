/**
 * כפתור "טען עוד" שמופיע בנייד מתחת לכרטיסים בדף הבית (useMobileReveal), ונעלם כשכל הכרטיסים מוצגים.
 * קרן לייזר מקיפה את הכפתור בלי הפסקה, כדי שייראה מזמין ללחיצה (load-more-laser ב-index.css,
 * לפי laser-border מ-finesse). ההתאמות לאתר: פינות ישרות כמו כל האתר (--radius: 0), רקע כמו של הכרטיסים
 * (bg-card של terminal-window), מסגרת של 2 פיקסלים כמו שלהם, וצבע הלייזר והטקסט לפי הצבע של כותרת הסקשן.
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
        "group relative block w-full overflow-hidden p-[2px] outline-none transition-transform focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.98] motion-reduce:active:scale-100",
        toneText[tone]
      )}
      style={{ "--laser-color": `var(--${tone})` } as CSSProperties}
    >
      <span aria-hidden className="load-more-laser" />
      <span
        dir="rtl"
        className="relative block bg-card px-6 py-3 font-mono text-sm font-bold transition-colors group-hover:bg-muted"
      >
        {label}
      </span>
    </button>
  );
}
