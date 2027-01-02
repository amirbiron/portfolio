/**
 * שלב 1 בסיפור: שלוש הבדיקות מקבלות וי ירוק בזו אחר זו.
 *
 * התנועה היא "בבדיקה, יש תשובה" (fx-scan) ממילון התנועה: קרן יורדת על הרשימה, וכל שורה מקבלת וי רק אחרי שהקרן
 * עברה את האמצע שלה. במילון הקרן חוזרת כל עוד אין תשובה. כאן התשובה ידועה מראש, ולכן היא עוברת פעם אחת ונעלמת,
 * לפי כלל הדקדוק של המילון: לולאה היא מצב, ותנועה חד־פעמית מספרת שמשהו קרה.
 * הטקסט קריא גם לפני שהקרן הגיעה אליו. מי שביקש פחות תנועה רואה את כל הבדיקות מסומנות מיד.
 */
import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { DrawnCheck } from "@/components/DrawnCheck";
import { CONSENT_TESTS } from "@/lib/bug-patterns";
import { cn } from "@/lib/utils";

const SCAN_SECONDS = 2.6;

export function TestScan() {
  const boxRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inView = useInView(boxRef, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();
  const [passed, setPassed] = useState(0);
  const allPassed = passed === CONSENT_TESTS.tests.length;

  // מיקום הקצה הבהיר של הקרן, מ-0 (ראש הרשימה) עד 1 (התחתית). הקרן עצמה היא שכבה בגודל הרשימה שיורדת מלמעלה
  const edge = useMotionValue(0);
  const y = useTransform(edge, v => `${(v - 1) * 100}%`);
  const opacity = useTransform(edge, [0, 0.06, 0.92, 1], [0, 1, 1, 0]);

  useEffect(() => {
    const list = listRef.current;
    if (!inView || !list) return;
    if (reduceMotion) {
      setPassed(CONSENT_TESTS.tests.length);
      return;
    }
    const rows = Array.from(list.children) as HTMLElement[];
    const scan = animate(edge, 1, {
      duration: SCAN_SECONDS,
      ease: [0.45, 0.1, 0.55, 0.9],
      // הגבהים נמדדים בכל עדכון ולא פעם אחת, כי סיבוב המסך באמצע הסריקה משנה אותם
      onUpdate: v => {
        const reached = v * list.clientHeight;
        setPassed(
          rows.filter(row => row.offsetTop + row.offsetHeight / 2 <= reached)
            .length
        );
      },
    });
    return () => scan.stop();
  }, [inView, reduceMotion, edge]);

  return (
    <div
      ref={boxRef}
      className={cn(
        "terminal-window transition-colors duration-700",
        allPassed && "border-primary/60"
      )}
    >
      <div dir="ltr" className="terminal-header">
        <div className="terminal-dot border-primary" />
        <div className="terminal-dot border-accent" />
        <div className="terminal-dot border-destructive" />
        <span className="ml-2 text-sm text-muted-foreground">
          {CONSENT_TESTS.file}
        </span>
      </div>
      <div className="relative overflow-hidden">
        {/* relative: ממנו נמדד ה-offsetTop של השורות */}
        <ul ref={listRef} className="relative divide-y divide-border">
          {CONSENT_TESTS.tests.map((test, i) => {
            const done = i < passed;
            return (
              <li
                key={test.name}
                className="flex items-start gap-3 px-4 py-2.5 md:items-center md:px-6 md:py-[clamp(0.75rem,2.2svh,1.75rem)]"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-colors duration-300 md:mt-0",
                    done
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border"
                  )}
                >
                  {done && <DrawnCheck className="size-3" strokeWidth={4} />}
                </span>
                <div className="min-w-0 flex-1 md:flex md:items-baseline md:justify-between md:gap-6">
                  {/* השם הוא קוד משמאל לימין, והוא יושב בצד ימין של השורה כמו הטקסט. wbr אחרי כל קו תחתון:
                      דפדפן לא שובר שורה בקו תחתון, והשם הארוך רחב ממסך של טלפון */}
                  <p
                    dir="ltr"
                    className={cn(
                      "text-right text-xs transition-colors duration-300 md:text-sm lg:text-base",
                      done ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    {test.name.split("_").map((word, j) => (
                      <span key={j}>
                        {j > 0 && (
                          <>
                            _<wbr />
                          </>
                        )}
                        {word}
                      </span>
                    ))}
                  </p>
                  <p className="mt-0.5 text-sm text-foreground/90 md:mt-0 lg:text-base">
                    {test.meaning}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        {!reduceMotion && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 border-b-2 border-primary bg-[linear-gradient(to_top,color-mix(in_oklab,var(--primary)_26%,transparent),transparent_60px)]"
            style={{ y, opacity }}
          />
        )}
      </div>
    </div>
  );
}
