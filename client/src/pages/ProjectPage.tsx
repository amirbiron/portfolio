/**
 * עמוד פרויקט מפורט — צילומי מסך, תיאור מורחב, ארכיטקטורה (Mermaid)
 */

import { Button } from "@/components/ui/button";
import {
  Github,
  ExternalLink,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  X,
  Bot,
  FileText,
} from "lucide-react";
import { useEffect, useId, useRef, useState, useCallback, type ComponentProps, type ComponentType } from "react";
import { Link, useParams } from "wouter";
import { motion, AnimatePresence, useReducedMotion, type Transition } from "framer-motion";
import mermaid from "mermaid";
import { ExternalLinkButton } from "@/components/ExternalLinkButton";
import { BugPatternsStory } from "@/components/bug-patterns/BugPatternsStory";
import { UseTheLibrary } from "@/components/bug-patterns/UseTheLibrary";
import { toast } from "sonner";
import { projects, type ProjectClosing, type ProjectStory, type Screenshot } from "@/lib/projects";

/** הקומפוננטה של כל סיפור אינטראקטיבי (story ב-projects.ts). סיפור שאין לו כאן קומפוננטה נכשל ב-pnpm check */
const projectStories: Record<ProjectStory, ComponentType> = {
  "bug-patterns": BugPatternsStory,
};

/** הקומפוננטה של כל סקשן סיום (closing ב-projects.ts), באותה צורה */
const projectClosings: Record<ProjectClosing, ComponentType> = {
  "use-bug-patterns": UseTheLibrary,
};

// הגדרות Mermaid לערכת נושא כהה
const mermaidConfig = {
  startOnLoad: false,
  theme: "dark" as const,
  themeVariables: {
    primaryColor: "#00ff41",
    primaryTextColor: "#e0e0e0",
    primaryBorderColor: "#00ff41",
    lineColor: "#00f5ff",
    secondaryColor: "#1a1a2e",
    tertiaryColor: "#0d0d1a",
    background: "#0d0d1a",
    mainBkg: "#1a1a2e",
    nodeBorder: "#00ff41",
    clusterBkg: "#1a1a2e",
    clusterBorder: "#00f5ff",
    titleColor: "#00ff41",
    edgeLabelBackground: "#1a1a2e",
  },
};


// קומפוננטת רינדור Mermaid
function MermaidDiagram({ chart }: { chart: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const renderDiagram = async () => {
      // אתחול לפני כל רינדור כדי לא לדרוס הגדרות גלובליות
      mermaid.initialize(mermaidConfig);
      const id = `mermaid-${Date.now()}`;
      try {
        const { svg } = await mermaid.render(id, chart);
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch {
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML =
            '<p class="text-destructive">שגיאה ברינדור הדיאגרמה</p>';
        }
      }
    };
    renderDiagram();
    return () => { cancelled = true; };
  }, [chart]);

  return (
    <div
      ref={containerRef}
      className="w-full overflow-x-auto [&_svg]:mx-auto [&_svg]:max-w-full"
    />
  );
}

/**
 * המעבר בין הבמה למסך המלא: התמונה עצמה גדלה מהמקום שלה, ובסגירה חוזרת אליו. זו התנועה של flip-dialog מ-finesse
 * (פתיחה ב-0.48 שניות עם cubic-bezier(.22,1,.36,1), סגירה ב-0.4 שניות עם cubic-bezier(.5,0,.75,0)), בנויה כאן עם layoutId.
 * בתנועה משותפת (layoutId) המעבר שרץ הוא של האלמנט שהתמונה נעה אליו: בפתיחה של התמונה במסך המלא, ובסגירה של התמונה שעל הבמה.
 * מקור: https://motion.dev/docs/react-layout-animations ("the transition defined for element we're animating to will be used"),
 * והמפתח layout נקרא ב-getValueTransition(layoutTransition, "layout") ב-create-projection-node.mjs (framer-motion 12.23.22).
 * במצב "הפחתת תנועה" (MotionConfig ב-App.tsx) אנימציית layout רצה עם type: false, כלומר התמונה מופיעה מיד בגודל המלא
 * (visualElement.shouldReduceMotion באותו קובץ).
 */
const ZOOM_OPEN: Transition = { layout: { duration: 0.48, ease: [0.22, 1, 0.36, 1] } };
const ZOOM_CLOSE: Transition = { layout: { duration: 0.4, ease: [0.5, 0, 0.75, 0] } };

/**
 * גלריית צילומי המסך: תמונה אחת גדולה על במה, רצועה של תמונות קטנות לבחירה, ומסך מלא.
 * חייבת לפחות תמונה אחת: הבמה קוראת את התמונה הראשונה. לפרויקט בלי צילומים העמוד לא מציג את הסקשן בכלל.
 *
 * - הבמה: חלון טרמינל בגובה קבוע, כדי שהעמוד לא יקפוץ במעבר בין תמונה רחבה לגבוהה. התמונה מוצגת שלמה, במרכז,
 *   ובצדדים שחור. תיבת ה-img היא בגודל התמונה עצמה (max-w-full max-h-full, בלי w-full ובלי object-contain): כך היחס
 *   שלה זהה ליחס של התמונה במסך המלא, והתמונה לא נמתחת בזמן ההגדלה. מהסיבה הזו גם אין עליה הגדלה ב-hover: היא משנה
 *   את הגודל הנמדד של התמונה בדיוק ברגע הלחיצה.
 * - הרצועה: כל תמונה ברוחב הטבעי שלה. צילום גבוה נחתך ליחס 9:16 מלמעלה, בעזרת רוחב מינימלי, בלי לשמור מידות בקוד.
 *   בפרויקט עם תמונה אחת אין רצועה ואין מונה.
 * - המסך המלא: ימינה עובר לתמונה הבאה ושמאלה לקודמת, כמו ברצועה, שבה התמונה הבאה יושבת מימין (העמוד עצמו LTR).
 *
 * שני מצבים נפרדים: איזו תמונה נבחרה (selected), והאם המסך המלא פתוח (open). מעבר תמונה במסך המלא מחליף גם את
 * התמונה שעל הבמה ואת הסימון ברצועה, כך שבסגירה התמונה מתכווצת אל המקום של עצמה ולא אל המקום של תמונה אחרת.
 * השינוי בתמונה לא מפעיל אנימציית layout: layoutDependency={open} מודד את התמונה רק כשהמסך המלא נפתח או נסגר
 * (getSnapshotBeforeUpdate ב-MeasureLayout.mjs), אחרת החלפת תמונה ביחס אחר הייתה נמתחת לגודל החדש.
 */
function ScreenshotGallery({ images }: { images: Screenshot[] }) {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  // התמונה שעל הבמה מורמת מעל המסך המלא (z-index 60 מול 50) מרגע הפתיחה ועד שהסגירה נגמרת. בסגירה היא זו שעפה
  // בחזרה לבמה, ובלי ההרמה הייתה עפה מתחת לרקע של המסך המלא, שעוד נעלם בדהייה. כשהמסך המלא פתוח היא מוסתרת
  // ממילא (visibility: hidden מ-framer-motion, כי layoutCrossfade={false}), כך שההרמה לא מכסה עליו
  const [raised, setRaised] = useState(false);
  const layoutId = `screenshot-${useId()}`;
  const reduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hasStrip = images.length > 1;
  const current = images[selected];

  const openZoom = () => {
    setRaised(true);
    setOpen(true);
  };
  const closeZoom = useCallback(() => setOpen(false), []);
  const goNext = useCallback(() => setSelected((i) => (i + 1) % images.length), [images.length]);
  const goPrev = useCallback(() => setSelected((i) => (i - 1 + images.length) % images.length), [images.length]);

  // מקלדת במסך המלא: Escape סוגר, החצים עוברים תמונה, ו-Tab נשאר בתוך המסך המלא ולא בורח לעמוד שמאחוריו
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeZoom();
      else if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "Tab" && dialogRef.current) {
        const buttons = Array.from(dialogRef.current.querySelectorAll<HTMLButtonElement>("button"));
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        const active = document.activeElement;
        if (!first || !last) return;
        if (!dialogRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, closeZoom, goNext, goPrev]);

  // בסגירה הפוקוס חוזר לבמה, כדי שמי שגולש במקלדת ימשיך מאותו מקום. preventScroll: אם העמוד נגלל בזמן
  // שהמסך המלא היה פתוח, הפוקוס לא יקפיץ אותו
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) stageRef.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);

  // גלילת הרצועה אל התמונה שנבחרה, רק כמה שצריך כדי שתיראה, ולא בטעינה הראשונה.
  // scrollBy על הרצועה עצמה ולא scrollIntoView: scrollIntoView גולל את כל המכלים שמעל האלמנט, כולל העמוד
  // (ברירת המחדל של container היא "all"), וגם עם block: "nearest" הוא מזיז את העמוד כשהרצועה רק בחלקה על המסך.
  // מקור: https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView
  const scrolledTo = useRef(selected);
  useEffect(() => {
    if (scrolledTo.current === selected) return;
    scrolledTo.current = selected;
    const strip = stripRef.current;
    const thumb = thumbRefs.current[selected];
    if (!strip || !thumb) return;
    const stripBox = strip.getBoundingClientRect();
    const thumbBox = thumb.getBoundingClientRect();
    const behavior = reduceMotion ? "auto" : "smooth";
    if (thumbBox.left < stripBox.left) strip.scrollBy({ left: thumbBox.left - stripBox.left, behavior });
    else if (thumbBox.right > stripBox.right) strip.scrollBy({ left: thumbBox.right - stripBox.right, behavior });
  }, [selected, reduceMotion]);

  return (
    <>
      <div className="terminal-window">
        <div className="terminal-header">
          <div className="terminal-dot border-primary" />
          <div className="terminal-dot border-accent" />
          <div className="terminal-dot border-destructive" />
          {hasStrip && (
            <span className="ml-auto text-sm text-muted-foreground tabular-nums">
              {selected + 1} / {images.length}
            </span>
          )}
        </div>
        {/* בלי overflow-hidden על חלון הטרמינל: בסגירה התמונה עפה בחזרה דרך הקצוות שלו, והוא היה חותך אותה */}
        <button
          ref={stageRef}
          type="button"
          aria-haspopup="dialog"
          onClick={openZoom}
          className="flex h-[318px] w-full cursor-zoom-in items-center justify-center bg-black focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary md:h-[560px]"
        >
          <motion.img
            layoutId={layoutId}
            layoutDependency={open}
            layoutCrossfade={false}
            transition={ZOOM_CLOSE}
            // הקריאה נלקחת מה-props של הרינדור שבו האנימציה התחילה, כך ש-open כאן הוא הערך של אותו רגע
            onLayoutAnimationComplete={() => {
              if (!open) setRaised(false);
            }}
            src={current.src}
            alt={current.alt}
            className={`max-h-full max-w-full${raised ? " relative z-[60]" : ""}`}
          />
        </button>
      </div>

      {hasStrip && (
        <div
          ref={stripRef}
          className="mt-4 flex gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((shot, i) => (
            <button
              key={shot.src}
              ref={(el) => {
                thumbRefs.current[i] = el;
              }}
              type="button"
              aria-current={i === selected ? "true" : undefined}
              onClick={() => setSelected(i)}
              className={`shrink-0 border-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary ${
                i === selected ? "border-accent" : "border-border hover:border-accent/50"
              }`}
            >
              <img
                src={shot.src}
                alt={shot.alt}
                className="block h-[84px] w-auto min-w-[47px] object-cover object-top md:h-[110px] md:min-w-[62px]"
              />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {open && (
          // layoutRoot: המסך המלא הוא fixed, ובלי זה Motion לא מביא בחשבון את גלילת העמוד כשהוא מודד את התמונה שבתוכו.
          // מקור: https://motion.dev/docs/react-layout-animations, "Animating within fixed containers"
          <motion.div
            ref={dialogRef}
            layoutRoot
            role="dialog"
            aria-modal="true"
            aria-label={current.alt}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={closeZoom}
          >
            {/* הרקע והכפתורים נעלמים בדהייה, והתמונה לא בתוכם: היא עפה בעצמה, בלי שהדהייה תעלים אותה בדרך */}
            <motion.div
              aria-hidden="true"
              className="absolute inset-0 bg-background/95"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            />

            <motion.img
              layoutId={layoutId}
              layoutDependency={open}
              layoutCrossfade={false}
              transition={ZOOM_OPEN}
              src={current.src}
              alt={current.alt}
              className="relative max-h-[90vh] max-w-[90vw]"
              onClick={(e) => e.stopPropagation()}
            />

            {/* מעל התמונה, כדי שבטלפון החיצים יהיו לחיצים גם כשהם על קצה התמונה. השכבה עצמה לא תופסת לחיצות */}
            <motion.div
              className="pointer-events-none absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Button
                autoFocus
                size="sm"
                variant="ghost"
                aria-label="סגירה"
                className="pointer-events-auto absolute top-4 right-4 text-foreground"
                onClick={closeZoom}
              >
                <X className="h-6 w-6" />
              </Button>

              {hasStrip && (
                <>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="התמונה הבאה"
                    className="pointer-events-auto absolute right-4 top-1/2 -translate-y-1/2 text-foreground"
                    onClick={(e) => {
                      e.stopPropagation();
                      goNext();
                    }}
                  >
                    <ChevronRight className="h-8 w-8" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="התמונה הקודמת"
                    className="pointer-events-auto absolute left-4 top-1/2 -translate-y-1/2 text-foreground"
                    onClick={(e) => {
                      e.stopPropagation();
                      goPrev();
                    }}
                  >
                    <ChevronLeft className="h-8 w-8" />
                  </Button>
                  <div className="absolute inset-x-0 bottom-4 text-center text-sm text-muted-foreground tabular-nums">
                    {selected + 1} / {images.length}
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/**
 * כפתור Code בפרויקט שנבנה ללקוח (clientProject ב-projects.ts): אין קישור לקוד, ולחיצה מציגה הודעה
 * שמסבירה למה. משמש בכותרת ובתחתית העמוד, ולכן מקבל את הגודל והעיצוב מבחוץ.
 */
function ClosedCodeButton(props: Omit<ComponentProps<typeof Button>, "onClick">) {
  return <Button {...props} onClick={() => toast.info("קוד סגור - פרויקט ללקוח")} />;
}

export default function ProjectPage() {
  const params = useParams<{ slug: string }>();

  // גלילה לראש העמוד בכניסה
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [params.slug]);

  const project = projects.find((p) => p.slug === params.slug);

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="terminal-window p-8 text-center">
          <p className="text-destructive text-lg mb-4">
            פרויקט לא נמצא
          </p>
          <Button asChild>
            <Link href="/">
              <ArrowRight className="mr-2 h-4 w-4" />
              חזרה לדף הבית
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  // כפתורי הפעולה (דמו, קוד, מאמר, Ask AI) מוצגים רק כשיש להם יעד. כפתור Code מוצג גם בפרויקט ללקוח,
  // ושם הוא מסביר שהקוד סגור. זה המקום היחיד שקובע אילו כפתורים מוצגים: הכפתורים בראש העמוד ובתחתית, ומספר
  // הכפתורים (שקובע את הפריסה), נגזרים כולם מכאן, כך שלא יכולים להיות ביניהם פערים
  const shownActions = {
    // הקישור עצמו ולא רק כן/לא, כדי שהכפתור ישתמש בו ו-TypeScript יידע שהוא קיים
    demo: project.demo,
    code: Boolean(project.repo || project.clientProject),
    article: project.article,
    askAi: Boolean(project.askAi),
  };
  const actionCount = Object.values(shownActions).filter(Boolean).length;
  const Story = project.story && projectStories[project.story];
  const Closing = project.closing && projectClosings[project.closing];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      {/* החזרה והכפתורים בשורה אחת, החזרה בצד שמאל והכפתורים בקצה הימני, ו-flex-wrap מוריד את הכפתורים לשורה משלהם
          רק כשהם לא נכנסים, במקום שיחרגו מהמסך.
          - כמה כפתורים, בטלפון (מתחת ל-sm): בשורה משלהם תמיד (basis-full), ברוחב שווה על כל השורה, כמו Details ו-Demo
            בכרטיס בדף הבית. יחד עם החזרה הם לא נכנסים: ב-codekeeper הם הגיעו 152px מעבר למסך של 360px.
          - כפתור אחד (בפרויקט ללקוח בלי דמו יש רק Code): באותה שורה עם החזרה, ברוחב התוכן שלו (only:flex-none, כלומר
            :only-child). במסך צר מדי לשניהם (320px) הוא יורד לשורה הבאה.
          מ-sm ומעלה הכל בשורה אחת, כמו קודם */}
      <header className="border-b border-border py-4">
        <div className="container flex flex-wrap items-center justify-between gap-3">
          <Button
            asChild
            variant="ghost"
            className="text-primary hover:text-primary/80"
          >
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Portfolio
            </Link>
          </Button>
          {/* ב-className עם תנאי, כל מחלקה היא מילה שלמה עם רווח לפני ה-${...}: Tailwind מוצא מחלקות בסריקה של הטקסט,
              ומחלקת הרווח של המסך הרחב, כשהודבקה ל-${, לא נמצאה ולא נוצרה, כך שהרווח בין הכפתורים ירד במחשב מ-12px ל-8px */}
          {actionCount > 0 && (
          <div className={`flex gap-2 sm:gap-3 ${actionCount > 1 ? "basis-full sm:basis-auto" : ""}`}>
            {shownActions.demo && (
              <ExternalLinkButton
                href={shownActions.demo}
                size="sm"
                className="flex-1 only:flex-none sm:flex-none bg-primary/20 text-primary border border-primary hover:bg-primary hover:text-primary-foreground"
              >
                <ExternalLink className="mr-2 h-3 w-3" />
                {project.demoLabel || "Demo"}
              </ExternalLinkButton>
            )}
            {shownActions.code && (project.repo ? (
              <ExternalLinkButton
                href={project.repo}
                size="sm"
                variant="outline"
                className="flex-1 only:flex-none sm:flex-none border-accent text-accent hover:bg-accent/10"
              >
                {project.repoLabel ? (
                  <ExternalLink className="mr-2 h-3 w-3" />
                ) : (
                  <Github className="mr-2 h-3 w-3" />
                )}
                {project.repoLabel || "Code"}
              </ExternalLinkButton>
            ) : (
              <ClosedCodeButton
                size="sm"
                variant="outline"
                className="flex-1 only:flex-none sm:flex-none border-accent text-accent hover:bg-accent/10"
              >
                <Github className="mr-2 h-3 w-3" />
                Code
              </ClosedCodeButton>
            ))}
            {shownActions.article && (
              <Button
                asChild
                size="sm"
                variant="outline"
                className="flex-1 only:flex-none sm:flex-none border-primary text-primary hover:bg-primary/10"
              >
                <Link href={`/blog/${shownActions.article}`}>
                  <FileText className="mr-2 h-3 w-3" />
                  Article
                </Link>
              </Button>
            )}
            {shownActions.askAi && (
              <Button
                asChild
                size="sm"
                className="flex-1 only:flex-none sm:flex-none bg-accent/20 text-accent border border-accent hover:bg-accent hover:text-accent-foreground"
              >
                <Link href={`/project/${project.slug}/ask-ai`}>
                  <Bot className="mr-2 h-3 w-3" />
                  Ask AI
                </Link>
              </Button>
            )}
          </div>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="py-16">
        <div className="container max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-primary neon-glow mb-3">
              {project.title}
            </h1>
            <p
              dir="rtl"
              className="text-xl text-foreground/90 mb-6"
            >
              {project.subtitle}
            </p>
            <p
              dir="rtl"
              className="text-foreground/70 leading-relaxed max-w-3xl mb-8"
            >
              {project.fullDescription}
            </p>

            {/* Tech Stack */}
            <div className="flex flex-wrap gap-2">
              {project.tech.map((t, i) => (
                <span
                  key={i}
                  className="text-xs px-3 py-1 bg-primary/10 border border-primary text-primary"
                >
                  {t}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* הסיפור האינטראקטיבי, בפרויקט שהעמוד שלו נבנה סביב אחד (story ב-projects.ts) */}
      {Story && <Story />}

      {/* Screenshots. בפרויקט בלי צילומי מסך אין סקשן */}
      {project.screenshots.length > 0 && (
      <section className="py-16 bg-card/50">
        <div className="container max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-2xl md:text-3xl font-bold text-accent neon-glow mb-8">
              $ ls ./screenshots
            </h2>
          </motion.div>
          {/* key: כפתור "הפרויקט הבא" מחליף פרויקט בלי להחליף את העמוד, והגלריה מתחילה מחדש מהתמונה הראשונה שלו */}
          <ScreenshotGallery key={project.slug} images={project.screenshots} />
        </div>
      </section>
      )}

      {/* Features & Challenges.
          overflow-x-clip: שני הבלוקים נכנסים בהחלקה מהצדדים (x: 30 ו-x: -30), ועד שגוללים אליהם הם מחכים מוזזים ושקופים.
          בטלפון הבלוק הימני חרג בזמן הזה 14px מעבר לקצה המסך, והדפדפן ספר אותו, כך שכל העמוד נחשב רחב מהמסך.
          הסקשן ברוחב המסך, ולכן מה שנחתך בקצה שלו הוא בדיוק מה שממילא מחוץ למסך: בתנועה עצמה לא משתנה כלום.
          clip ולא hidden: הוא לא הופך את הסקשן למכל גלילה, והציר האנכי נשאר visible (visible ו-clip מתחלפים ל-auto
          ו-hidden רק כשהציר השני אינו visible ואינו clip). מקור: https://developer.mozilla.org/en-US/docs/Web/CSS/overflow-x */}
      <section className="py-16 overflow-x-clip">
        <div className="container max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Features */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="terminal-window h-full">
                <div className="terminal-header">
                  <div className="terminal-dot border-primary" />
                  <div className="terminal-dot border-accent" />
                  <div className="terminal-dot border-destructive" />
                  <span className="text-sm text-muted-foreground ml-2">
                    features.md
                  </span>
                </div>
                <div dir="rtl" className="p-6 space-y-3">
                  <h3 className="text-lg font-bold text-primary mb-4">
                    פיצ'רים עיקריים
                  </h3>
                  {project.features.map((f, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-primary mt-0.5">▸</span>
                      <span className="text-foreground/80 text-sm">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Challenges */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
            >
              <div className="terminal-window h-full">
                <div className="terminal-header">
                  <div className="terminal-dot border-primary" />
                  <div className="terminal-dot border-accent" />
                  <div className="terminal-dot border-destructive" />
                  <span className="text-sm text-muted-foreground ml-2">
                    challenges.md
                  </span>
                </div>
                <div dir="rtl" className="p-6 space-y-3">
                  <h3 className="text-lg font-bold text-accent mb-4">
                    אתגרים טכניים
                  </h3>
                  {project.challenges.map((c, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-accent mt-0.5">▸</span>
                      <span className="text-foreground/80 text-sm">{c}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Architecture Diagram */}
      <section className="py-16 bg-card/50">
        <div className="container max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-2xl md:text-3xl font-bold text-destructive neon-glow mb-8">
              $ cat architecture.mmd
            </h2>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="terminal-window">
              <div className="terminal-header">
                <div className="terminal-dot border-primary" />
                <div className="terminal-dot border-accent" />
                <div className="terminal-dot border-destructive" />
                <span className="text-sm text-muted-foreground ml-2">
                  {project.slug}.architecture.mmd
                </span>
              </div>
              <div className="p-6">
                <MermaidDiagram chart={project.mermaidDiagram} />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* סקשן הסיום, בפרויקט שיש לו אחד (closing ב-projects.ts) */}
      {Closing && <Closing />}

      {/* Footer CTA */}
      <section className="py-12 border-t border-border">
        <div className="container max-w-5xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
            <Button
              asChild
              variant="ghost"
              className="text-primary"
            >
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Portfolio
              </Link>
            </Button>
            {/* בטלפון (מתחת ל-md), בפרויקט עם Ask AI: כמו בכרטיס בדף הבית, הדמו והקוד בשורה ברוחב שווה, ו-Ask AI ברוחב
                מלא מתחתם. שלושתם בשורה אחת רחבים מהמסך (ב-codekeeper-mcp ב-64px), והשורה ממורכזת, כך שהכפתור הראשון נחתך
                גם משמאל, במקום שאי אפשר לגלול אליו. בפרויקט בלי Ask AI שני הכפתורים נכנסים בשורה, והם נשארים כמו שהיו.
                פרויקט עם כפתור אחד בלבד מקבל אותו רק בראש העמוד: בתחתית הוא היה חוזר על אותו כפתור, בלי שום דבר שלצידו */}
            {actionCount > 1 && (
            <div className={shownActions.askAi ? "flex w-full flex-col gap-2 md:w-auto md:flex-row md:gap-3" : "flex gap-3"}>
              <div className="flex gap-3">
              {shownActions.demo && (
                <ExternalLinkButton
                  href={shownActions.demo}
                  className={`${shownActions.askAi ? "flex-1 md:flex-none" : ""} bg-primary text-primary-foreground hover:bg-primary/90 neon-border`}
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  {project.demoLabel || "Demo"}
                </ExternalLinkButton>
              )}
              {shownActions.code && (project.repo ? (
                <ExternalLinkButton
                  href={project.repo}
                  variant="outline"
                  className={`${shownActions.askAi ? "flex-1 md:flex-none" : ""} border-accent text-accent hover:bg-accent/10`}
                >
                  {project.repoLabel ? (
                    <ExternalLink className="mr-2 h-4 w-4" />
                  ) : (
                    <Github className="mr-2 h-4 w-4" />
                  )}
                  {project.repoLabel || "Code"}
                </ExternalLinkButton>
              ) : (
                <ClosedCodeButton
                  variant="outline"
                  className={`${shownActions.askAi ? "flex-1 md:flex-none" : ""} border-accent text-accent hover:bg-accent/10`}
                >
                  <Github className="mr-2 h-4 w-4" />
                  Code
                </ClosedCodeButton>
              ))}
              {shownActions.article && (
                <Button
                  asChild
                  variant="outline"
                  className={`${shownActions.askAi ? "flex-1 md:flex-none" : ""} border-primary text-primary hover:bg-primary/10`}
                >
                  <Link href={`/blog/${shownActions.article}`}>
                    <FileText className="mr-2 h-4 w-4" />
                    Article
                  </Link>
                </Button>
              )}
              </div>
              {shownActions.askAi && (
                <Button
                  asChild
                  className="w-full md:w-auto bg-accent text-accent-foreground hover:bg-accent/90 neon-border"
                >
                  <Link href={`/project/${project.slug}/ask-ai`}>
                    <Bot className="mr-2 h-4 w-4" />
                    Ask AI about {project.title}
                  </Link>
                </Button>
              )}
            </div>
            )}
          </div>

          {/* הצעה לפרויקט הבא */}
          {(() => {
            const currentIdx = projects.findIndex((p) => p.slug === params.slug);
            const nextProject = projects[(currentIdx + 1) % projects.length];
            if (!nextProject || nextProject.slug === params.slug) return null;
            return (
              <div className="flex justify-center">
                {/* הגלילה לראש העמוד נעשית ב-useEffect שבראש הקומפוננטה, כשה-slug מתחלף */}
                <Link
                  href={`/project/${nextProject.slug}`}
                  className="terminal-window p-4 hover:scale-[1.02] transition-all duration-200 cursor-pointer max-w-md w-full"
                >
                  <p className="text-xs text-muted-foreground font-mono mb-2 text-center">$ cd ../next-project</p>
                  <h3 className="text-sm font-bold text-primary text-center">
                    {nextProject.title}
                  </h3>
                </Link>
              </div>
            );
          })()}
        </div>
      </section>
    </div>
  );
}
