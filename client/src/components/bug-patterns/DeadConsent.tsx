/**
 * שלב 2 בסיפור: מסך אישור שלא מגיב ללחיצה, כמו שהמשתמש ראה אותו.
 *
 * הכפתורים לא זזים ולא משתנים בלחיצה, בכוונה: השקט שלהם הוא המסר. לכן אין להם מצב active או hover, ורק מסגרת
 * המיקוד של המקלדת נשארת. מה שכן קורה הוא ההודעה שמופיעה מתחתיהם אחרי SILENCE_MS, גם אחרי "ביטול": שני הכפתורים
 * היו באותו טופס, והדפדפן חסם את הטופס כולו.
 *
 * הצבעים והפינות הם של המסך האמיתי במצב כהה (_page ב-app/mcp/oauth_consent.py של Markdown-Docs) ולא של האתר,
 * כדי שיהיה ברור שזה מסך של אפליקציה אחרת ולא כפתור שבור באתר.
 */
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

/** כמה זמן לא קורה כלום אחרי הלחיצה */
const SILENCE_MS = 1200;

const CONSENT_BUTTON =
  "min-h-11 rounded-[8px] border px-5 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function SilenceMessage() {
  return (
    <>
      <strong className="text-accent">לא קרה כלום?</strong> זה בדיוק מה שהמשתמש
      ראה. בלי שגיאה ובלי הודעה.
    </>
  );
}

export function DeadConsent() {
  const [clicked, setClicked] = useState(false);
  const [answered, setAnswered] = useState(false);
  const messageRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // נספר מהלחיצה הראשונה. מי שלוחץ שוב ושוב, כי לא קורה כלום, לא דוחה את ההודעה
  useEffect(() => {
    if (!clicked) return;
    const timer = setTimeout(() => setAnswered(true), SILENCE_MS);
    return () => clearTimeout(timer);
  }, [clicked]);

  // ההודעה חייבת להיראות, גם כשהכפתור היה בקצה התחתון של המסך. block: "nearest" לא גולל כשהיא כבר כולה במסך.
  // מקור: https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView
  useEffect(() => {
    if (!answered) return;
    messageRef.current?.scrollIntoView({
      block: "nearest",
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [answered, reduceMotion]);

  return (
    <div className="grid gap-3 md:grid-cols-[1fr_26rem] lg:grid-cols-[1fr_30rem] md:items-start md:gap-10">
      <p className="text-lg font-bold text-accent md:pt-6 md:text-2xl md:leading-snug lg:text-3xl lg:leading-snug">
        עכשיו תורכם. נסו לאשר את החיבור.
      </p>
      <div>
        <div
          role="group"
          aria-labelledby="consent-title"
          className="rounded-[14px] border border-[#2c3239] bg-[#1c2026] p-5 font-sans text-[#e6e9ed] md:p-6 lg:p-7"
        >
          {/* שם המוצר לא נשבר באמצע: מקף שנשאר בסוף שורה קופץ לצד הלא נכון של השם */}
          <h3 id="consent-title" className="mb-4 text-xl font-bold lg:text-2xl">
            לאשר חיבור{" "}
            <span className="whitespace-nowrap">ל-Markdown-Docs?</span>
          </h3>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setClicked(true)}
              className={`${CONSENT_BUTTON} border-transparent bg-[#2f6feb] text-white`}
            >
              אישור
            </button>
            <button
              type="button"
              onClick={() => setClicked(true)}
              className={`${CONSENT_BUTTON} border-[#3a424b] bg-[#1c2026] text-[#aeb6c0]`}
            >
              ביטול
            </button>
          </div>
        </div>
        {/* העותק הנסתר שומר את המקום של ההודעה, בגובה המדויק שלה בכל רוחב, כדי ששום דבר לא יזוז כשהיא מופיעה.
            האזור החי קיים מהתחלה וריק: קורא מסך מקריא שינוי בתוך אזור שכבר קיים */}
        <div
          ref={messageRef}
          className="grid scroll-mb-6 pt-3 leading-relaxed lg:text-lg"
        >
          <p aria-hidden="true" className="invisible col-start-1 row-start-1">
            <SilenceMessage />
          </p>
          <div aria-live="polite" className="col-start-1 row-start-1">
            {answered && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <SilenceMessage />
              </motion.p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
