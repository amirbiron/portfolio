/**
 * הסיפור שעמוד Amir Bug Patterns נבנה סביבו: באג אחד אמיתי, מהבדיקות הירוקות ועד הכלל שנכתב ממנו, ואחריו הסבר קצר
 * על ההפניות שמביאות את הסוכן לכלל.
 *
 * חשיפה הדרגתית: המבקר צריך ללחוץ לפני שהוא קורא למה זה לא עבד. לכן הבדיקות ומסך האישור ממלאים מסך שלם
 * (min-h-svh), ולפני ההסבר יש רווח (EXPLANATION_GAP), כך שכשמסך האישור באמצע החלון ההסבר עוד מתחת לקצה. שום דבר
 * לא נעול: מי שגולל בלי ללחוץ קורא הכל.
 *
 * המקרה רחב יותר משאר הסקשנים בעמוד (max-w-6xl מול max-w-5xl), והטקסט והריווח במסך הראשון גדלים עם גובה החלון
 * (svh), כי המקרה הוא החלק המרכזי של העמוד.
 */
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { COMMITS, SEO_CHECK_RULE_COMMENT } from "@/lib/bug-patterns";
import { cn } from "@/lib/utils";
import { DeadConsent } from "./DeadConsent";
import { RequestTracks } from "./RequestTracks";
import { TestScan } from "./TestScan";

const EXPLANATION_GAP = "pt-[26svh]";

export function BugPatternsStory() {
  return (
    <>
      <DeadButtonCase />
      <HowTheAgentKnows />
    </>
  );
}

/** המקרה עצמו: כל הבדיקות עברו, והכפתור לא עבד */
function DeadButtonCase() {
  return (
    <article dir="rtl" aria-labelledby="case-title">
      {/* שלבים 1 ו-2: הבדיקות, ומתחתיהן מסך האישור */}
      <div className="flex min-h-svh flex-col justify-center border-t border-border bg-card/50 py-8 md:py-12">
        <div className="container max-w-6xl space-y-5 md:space-y-[clamp(1.5rem,4.5svh,3.5rem)]">
          <h2
            id="case-title"
            className="text-3xl leading-tight font-bold text-balance md:text-5xl md:leading-tight lg:text-6xl lg:leading-tight"
          >
            כל הבדיקות עברו. אפשר לעלות לפרודקשן?
          </h2>
          <TestScan />
          <DeadConsent />
        </div>
      </div>

      {/* שלב 3: למה הבדיקות לא ראו */}
      <div className={cn("bg-card/50 pb-16 md:pb-24", EXPLANATION_GAP)}>
        <Reveal className="container max-w-6xl">
          <h3 className="mb-6 text-2xl font-bold md:text-3xl">
            למה הבדיקות לא ראו
          </h3>
          <RequestTracks />
          <p className="mt-8 max-w-3xl text-lg leading-relaxed text-foreground/90">
            הבדיקות שלחו בקשה ישר לשרת. אף אחת מהן לא הגישה את הטופס שעל המסך,
            ולכן אף אחת לא ראתה שהדפדפן חוסם אותו. גם הבדיקה של תהליך האישור
            המלא דילגה על הכפתור. כשהרצנו את זה בדפדפן אמיתי, יצאו אפס בקשות
            אחרי הלחיצה.
          </p>
          <p className="mt-2">
            <CommitLink href={COMMITS.consentFix}>לתיקון בגיטהאב</CommitLink>
          </p>
        </Reveal>
      </div>

      {/* שלב 4: הכלל */}
      <div className="py-16 md:py-24">
        <Reveal className="container max-w-6xl">
          <p className="text-lg text-foreground/80">
            באותו יום נכנס לספרייה כלל חדש:{" "}
            <strong className="mt-3 block max-w-3xl text-2xl leading-snug text-balance text-accent md:text-4xl md:leading-snug">
              הבדיקה חייבת לעבור דרך אותו ממשק כמו הצרכן.
            </strong>
          </p>
        </Reveal>
      </div>

      {/* שלב 5: הסיום */}
      <div className="border-y-2 border-primary bg-primary/10 py-16 md:py-24">
        <Reveal className="container max-w-6xl">
          <h3 className="text-xl font-bold md:text-2xl">
            ואיפה הכלל הזה עובד היום?
          </h3>
          <p className="mt-4 text-3xl leading-tight font-bold text-balance text-primary neon-glow md:text-5xl md:leading-tight">
            ממש כאן, באתר שאתם קוראים עכשיו.
          </p>
          <p className="mt-8 max-w-3xl text-lg leading-relaxed text-foreground/90">
            חודשיים וחצי אחר כך נכתבה בדיקה למפת האתר, הקובץ שמספר לגוגל אילו
            עמודים יש כאן. היה אפשר להסתפק בבדיקה שהקובץ נוצר. אבל מה אם השרת
            מחזיר במקומו את דף הבית? לכן הבדיקה מפעילה את שרת הייצור ומבקשת ממנו
            את המפה, כמו שמנוע חיפוש מבקש אותה.
          </p>
          <div className="terminal-window mt-8">
            <div dir="ltr" className="terminal-header">
              <span className="text-sm text-muted-foreground">
                scripts/check-seo.mjs
              </span>
            </div>
            <p className="px-4 py-5 leading-relaxed text-accent md:px-6">
              <code className="font-[inherit]">
                <span aria-hidden="true">{"// "}</span>
                <IsolatedLatin text={SEO_CHECK_RULE_COMMENT} />
              </code>
            </p>
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-x-4">
            <CommitLink href={COMMITS.sitemapCheck}>
              לקומיט שבו נכתבה הבדיקה
            </CommitLink>
            <span className="text-sm text-foreground/70">
              אז הקובץ עוד נקרא <bdi dir="ltr">check-sitemap.mjs</bdi>.
            </span>
          </p>
        </Reveal>
      </div>
    </article>
  );
}

/** שני ניסוחים של אותה הפניה. שניהם מפושטים להמחשה, ולכן הם מוצגים ככרטיסים ולא כציטוט או כבלוק קוד */
function HowTheAgentKnows() {
  return (
    <section dir="rtl" aria-labelledby="triggers-title" className="pt-16">
      <Reveal className="container max-w-5xl">
        <h2
          id="triggers-title"
          className="mb-6 text-2xl font-bold text-accent md:text-3xl"
        >
          איך הסוכן יודע מה לקרוא?
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Trigger label="הנוסח הראשון" tone="before">
            כשאתה נוגע ב-Repo Sync Engine, קרא את הכלל.
          </Trigger>
          <Trigger label="אחרי התיקון" tone="after">
            כשאתה נוגע ב-<bdi dir="ltr">find_one_and_update</bdi> או ב-
            <bdi dir="ltr">upsert</bdi>, קרא את הכלל.
          </Trigger>
        </div>
        <p className="mt-6 max-w-3xl leading-relaxed text-foreground/80">
          ההפניה הראשונה היא שם של רכיב במערכת, ומי שכותב את הקוד לא בהכרח יודע
          שהוא נמצא בתוכו. את השנייה הוא מזהה לפי הקוד שהוא עומד לכתוב.
        </p>
        <p className="mt-6 max-w-3xl text-xl leading-relaxed font-bold text-balance text-primary md:text-2xl">
          האם מי שעומד לכתוב את הקוד יזהה את עצמו בניסוח, לפני שהוא יודע מה
          הבאג?
        </p>
        <p className="mt-4 text-sm text-foreground/70">
          הנוסחים כאן מקוצרים.{" "}
          <CommitLink href={COMMITS.triggerRewrite}>
            המקור המלא בקומיט.
          </CommitLink>
        </p>
      </Reveal>
    </section>
  );
}

function Trigger({
  label,
  tone,
  children,
}: {
  label: string;
  tone: "before" | "after";
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "border-2 bg-card p-5",
        tone === "before" ? "border-destructive/60" : "border-primary/60"
      )}
    >
      <h3
        className={cn(
          "mb-2 flex items-center gap-2 text-sm font-bold",
          tone === "before" ? "text-destructive" : "text-primary"
        )}
      >
        <span aria-hidden="true" className="size-2.5 rounded-full bg-current" />
        {label}
      </h3>
      <p className="text-lg leading-relaxed">{children}</p>
    </div>
  );
}

/** כניסה בגלילה, כמו בשאר הסקשנים של עמוד הפרויקט */
function Reveal({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** קישור לקומיט, בתוך טקסט. הגובה המינימלי הוא בשביל אצבע, כי הקישור עומד בשורה משלו */
function CommitLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="inline-flex min-h-11 items-center gap-2 text-accent underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {children}
      <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
    </a>
  );
}

/**
 * טקסט עברי עם שמות של קבצים באנגלית. כל שם מבודד בפני עצמו: בלי הבידוד, שני שמות שרק פסיק מפריד ביניהם
 * מוצגים כקטע אחד משמאל לימין, והשני נקרא לפני הראשון. הטקסט עצמו לא משתנה, ולכן העתקה נותנת את המקור.
 */
function IsolatedLatin({ text }: { text: string }) {
  return text.split(/([A-Za-z][\w./-]*\w)/).map((part, i) =>
    i % 2 ? (
      <bdi key={i} dir="ltr">
        {part}
      </bdi>
    ) : (
      part
    )
  );
}
