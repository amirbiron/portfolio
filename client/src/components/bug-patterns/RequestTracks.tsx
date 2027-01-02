/**
 * שלב 3 בסיפור: אותה בקשה בשני מסלולים, זה מתחת לזה, עם אותן תחנות באותו מקום.
 * הבדיקות: הבקשה עוקפת את הדפדפן, מגיעה ישר לשרת וחוזרת עם וי. המשתמש: הלחיצה נעצרת בדפדפן, והשרת נשאר אפור.
 *
 * חבילת המידע היא מ"מסתנכרן" (fx-sync) במילון התנועה, במעבר אחד ולא בלולאה: כאן משהו קרה, זה לא מצב. היא יוצאת
 * מימין לשמאל, כי קדימה ב-RTL זה שמאלה. שני המסלולים רצים אחד אחרי השני, כדי שרק דבר אחד יזוז בכל רגע.
 * הריצה מתחילה כשהמסלולים נכנסים למסך, פעם אחת. מי שביקש פחות תנועה רואה ישר את המצב הסופי.
 *
 * המיקומים הם באחוזים מהקצה הימני של המסלול, ולכן הם נכונים בכל רוחב. הציור הוא תרשים עם כיוון קבוע
 * (מימין לשמאל), ולכן right ולא inset-inline-start: החבילה, הקווים והתחנות נמדדים כולם מאותו קצה.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { DrawnCheck } from "@/components/DrawnCheck";
import { cn } from "@/lib/utils";

/** המרחק של כל תחנה מהקצה הימני, באחוזים. המסלול העוקף עולה לפני הדפדפן ויורד אחריו */
const START = 10;
const BROWSER = 50;
const SERVER = 90;
const BYPASS_UP = 29;
const BYPASS_DOWN = 71;
/** הגובה של שני הקווים, באחוזים מגובה המסלול: הקו שעליו התחנות, והקו העוקף שמעליו */
const LINE = 68;
const BYPASS = 14;

type Point = { right: number; top: number };

const TEST_ROUTE: Point[] = [
  { right: START, top: LINE },
  { right: BYPASS_UP, top: LINE },
  { right: BYPASS_UP, top: BYPASS },
  { right: BYPASS_DOWN, top: BYPASS },
  { right: BYPASS_DOWN, top: LINE },
  { right: SERVER, top: LINE },
];
const USER_ROUTE: Point[] = [
  { right: START, top: LINE },
  { right: BROWSER, top: LINE },
];

/** הקו של מסלול, ב-SVG שנמתח על כל התיבה (viewBox 0 0 100 100). הציר של SVG מתחיל משמאל, ולכן 100 פחות right */
const toPath = (route: Point[]) =>
  route.map((p, i) => `${i ? "L" : "M"}${100 - p.right} ${p.top}`).join("");

/** השלבים לפי הסדר. כל שלב נגמר כשהחבילה שלו מגיעה ליעד */
const PHASES = [
  "wait",
  "test-goes",
  "test-returns",
  "click-goes",
  "done",
] as const;
type Phase = (typeof PHASES)[number];

export function RequestTracks() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("wait");
  const reached = (wanted: Phase) =>
    PHASES.indexOf(phase) >= PHASES.indexOf(wanted);

  useEffect(() => {
    if (!inView) return;
    setPhase(reduceMotion ? "done" : "test-goes");
  }, [inView, reduceMotion]);

  return (
    <div ref={ref} className="space-y-4">
      <Track
        title="מה שהבדיקות עשו"
        description="הבקשה עוקפת את הדפדפן, מגיעה ישר לשרת וחוזרת עם וי ירוק."
        start="הבקשה"
        route={TEST_ROUTE}
        tone="ok"
        routeDone={reached("test-returns")}
        startBadge={reached("click-goes") && <PassBadge />}
        server={reached("test-returns") ? "ok" : "idle"}
      >
        {phase === "test-goes" && (
          <Packet
            route={TEST_ROUTE}
            seconds={1.9}
            onArrive={() => setPhase("test-returns")}
          >
            <span className="block size-3 bg-accent" />
          </Packet>
        )}
        {phase === "test-returns" && (
          <Packet
            route={[...TEST_ROUTE].reverse()}
            seconds={1.5}
            onArrive={() => setPhase("click-goes")}
          >
            <PassBadge />
          </Packet>
        )}
      </Track>
      <Track
        title="מה שהמשתמש עשה"
        description="הלחיצה מגיעה לדפדפן ונעצרת שם, עם איקס אדום. השרת נשאר אפור."
        start="הלחיצה"
        route={USER_ROUTE}
        tone="blocked"
        routeDone={reached("done")}
        browserBadge={reached("done") && <BlockBadge />}
        browser={reached("done") ? "blocked" : "idle"}
      >
        {phase === "click-goes" && (
          <Packet
            route={USER_ROUTE}
            seconds={1}
            onArrive={() => setPhase("done")}
          >
            <span className="block size-3 bg-accent" />
          </Packet>
        )}
      </Track>
    </div>
  );
}

type StationState = "idle" | "ok" | "blocked";

function Track({
  title,
  description,
  start,
  route,
  tone,
  routeDone,
  startBadge,
  browserBadge,
  browser = "idle",
  server = "idle",
  children,
}: {
  title: string;
  /** מה רואים בתרשים, במילים, לקורא מסך */
  description: string;
  start: string;
  route: Point[];
  tone: "ok" | "blocked";
  /** הקו נצבע רק אחרי שהחבילה עברה בו */
  routeDone: boolean;
  startBadge?: ReactNode;
  browserBadge?: ReactNode;
  browser?: StationState;
  server?: StationState;
  /** החבילה, בזמן שהיא בדרך */
  children: ReactNode;
}) {
  return (
    <figure className="terminal-window px-4 pt-4 pb-3 md:px-6">
      <figcaption className="text-lg font-bold">
        {title}
        <span className="sr-only">: {description}</span>
      </figcaption>
      <div aria-hidden="true" className="relative h-32 md:h-36">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-0 size-full"
        >
          {/* הדרך המלאה, דרך הדפדפן אל השרת. מקווקו, כי בשני המסלולים אף אחד לא עבר בה עד הסוף */}
          <path
            d={toPath([
              { right: START, top: LINE },
              { right: SERVER, top: LINE },
            ])}
            className="stroke-foreground/30"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={toPath(route)}
            className={cn(
              "transition-opacity duration-500",
              tone === "ok" ? "stroke-primary" : "stroke-destructive",
              routeDone ? "opacity-100" : "opacity-0"
            )}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {/* לפני התחנות, ולכן מתחתיהן: החבילה יוצאת מתוך תחנה ונכנסת לתוך תחנה, בלי לכסות את השם שלה */}
        {children}
        <Station right={START} state="start" badge={startBadge}>
          {start}
        </Station>
        <Station right={BROWSER} state={browser} badge={browserBadge}>
          דפדפן
        </Station>
        <Station right={SERVER} state={server}>
          שרת
        </Station>
      </div>
    </figure>
  );
}

function Station({
  right,
  state,
  badge,
  children,
}: {
  right: number;
  state: StationState | "start";
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "absolute translate-x-1/2 -translate-y-1/2 border bg-background px-3 py-2 text-sm whitespace-nowrap transition-colors duration-500 md:px-5 md:py-2.5 md:text-base",
        state === "start" && "border-foreground/50 text-foreground",
        state === "idle" && "border-foreground/30 text-foreground/60",
        state === "ok" && "border-primary text-primary",
        state === "blocked" && "border-destructive text-destructive"
      )}
      style={{ right: `${right}%`, top: `${LINE}%` }}
    >
      {children}
      {badge && <span className="absolute -top-3.5 -right-3.5">{badge}</span>}
    </div>
  );
}

function PassBadge() {
  return (
    <span className="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
      <DrawnCheck className="size-3.5" strokeWidth={4} />
    </span>
  );
}

function BlockBadge() {
  return (
    <span className="grid size-6 place-items-center rounded-full bg-destructive text-background">
      <X className="size-4" strokeWidth={3.5} />
    </span>
  );
}

/** חבילה שעוברת את המסלול פעם אחת, במהירות אחידה לפי אורך הקטעים, ומודיעה כשהגיעה */
function Packet({
  route,
  seconds,
  onArrive,
  children,
}: {
  route: Point[];
  seconds: number;
  onArrive: () => void;
  children: ReactNode;
}) {
  return (
    <motion.span
      className="absolute translate-x-1/2 -translate-y-1/2"
      initial={{ right: `${route[0].right}%`, top: `${route[0].top}%` }}
      animate={{
        right: route.map(p => `${p.right}%`),
        top: route.map(p => `${p.top}%`),
      }}
      transition={{ duration: seconds, ease: "linear", times: toTimes(route) }}
      onAnimationComplete={onArrive}
    >
      {children}
    </motion.span>
  );
}

/** מתי החבילה מגיעה לכל נקודה, מ-0 עד 1, לפי המרחק שעברה */
function toTimes(route: Point[]): number[] {
  const distances = route.map((p, i) =>
    i === 0
      ? 0
      : Math.abs(p.right - route[i - 1].right) +
        // קטע אנכי קצר בהרבה על המסך מקטע אופקי באותו אחוז, כי המסלול רחב ונמוך
        Math.abs(p.top - route[i - 1].top) / 4
  );
  const total = distances.reduce((sum, d) => sum + d, 0);
  let passed = 0;
  return distances.map(d => (passed += d) / total);
}
