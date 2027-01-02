/**
 * סקשן הסיום של עמוד Amir Bug Patterns: הזמנה להשתמש בספרייה, עם הסבר בשלושה שלבים וכפתור שמעתיק פרומפט מוכן
 * לסוכן של המבקר. הוא לא חלק מהסיפור (BugPatternsStory), כי הסיפור מוצג מיד אחרי הפתיחה והסקשן הזה בסוף העמוד.
 */
import { CopyTextButton } from "@/components/CopyTextButton";
import { LIBRARY_LINKS, LIBRARY_PROMPT } from "@/lib/bug-patterns";
import { ExternalTextLink, Reveal } from "./shared";

export function UseTheLibrary() {
  return (
    <section
      dir="rtl"
      aria-labelledby="use-library-title"
      className="border-t border-border py-16 md:py-20"
    >
      <Reveal className="container max-w-5xl">
        <h2
          id="use-library-title"
          className="text-2xl font-bold text-balance text-primary md:text-3xl"
        >
          רוצים להשתמש בספרייה בפרויקט שלכם?
        </h2>
        <p className="mt-4 text-lg leading-relaxed">
          היא פתוחה לכולם, בחינם. כך מתאימים אותה לפרויקט חדש:
        </p>
        {/* leading-8: יש בשלב הראשון חמישה קישורים בתוך הטקסט, והשורות רחוקות מספיק כדי ללחוץ על אחד בלי לפגוע בשכן */}
        <ol className="mt-6 max-w-3xl list-decimal space-y-4 ps-8 leading-8 text-foreground/90 marker:font-bold marker:text-primary">
          <li>
            <strong className="text-foreground">
              אוספים את הכללים למסמך אחד.
            </strong>{" "}
            לוקחים את הכללים{" "}
            <ExternalTextLink href={LIBRARY_LINKS.universal}>
              הכלליים
            </ExternalTextLink>
            ,{" "}
            <ExternalTextLink href={LIBRARY_LINKS.critical}>
              האבטחה ואובדן הנתונים
            </ExternalTextLink>{" "}
            ו
            <ExternalTextLink href={LIBRARY_LINKS.testing}>
              הבדיקות
            </ExternalTextLink>
            , ואת{" "}
            <ExternalTextLink href={LIBRARY_LINKS.recurring}>
              הדפוסים שחזרו ביותר מפרויקט אחד
            </ExternalTextLink>
            . מוסיפים את{" "}
            <ExternalTextLink href={LIBRARY_LINKS.stacks}>
              הקבצים של הטכנולוגיות שלכם
            </ExternalTextLink>
            , כמו React או Postgres.
          </li>
          <li>
            <strong className="text-foreground">נותנים ל-AI לסנן.</strong>{" "}
            מצרפים את האפיון של הפרויקט ומבקשים להוריד את מה שלא רלוונטי. גם
            מהקבצים של הטכנולוגיות, כי לא כל פרויקט משתמש בכל מה שיש בהן.
          </li>
          <li>
            <strong className="text-foreground">
              שומרים את התוצאה ב-<bdi dir="ltr">CLAUDE.md</bdi>,
            </strong>{" "}
            או ב-<bdi dir="ltr">AGENTS.md</bdi>, לפי הסוכן שלכם.
          </li>
        </ol>
        <p className="mt-6 max-w-3xl leading-relaxed text-foreground/90">
          עושים את זה פעם אחת לכל פרויקט. משם והלאה הסוכן מתחיל כל סשן כשהכללים
          כבר מולו.
        </p>
        <div className="mt-8 flex flex-col gap-4 border-2 border-primary/60 bg-card p-5 sm:w-fit sm:flex-row sm:items-center sm:gap-6">
          <strong className="text-lg">מעדיפים שה-AI יעשה הכול?</strong>
          <CopyTextButton
            text={LIBRARY_PROMPT}
            label="העתקת הפרומפט"
            title="העתקת הפרומפט ללוח"
            size="large"
          />
        </div>
      </Reveal>
    </section>
  );
}
