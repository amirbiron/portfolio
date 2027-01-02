/**
 * כפתור שמעתיק טקסט ללוח, עם חיווי "הועתק" או "ההעתקה נכשלה" לשתי שניות.
 * משמש את עמוד הבלוג (העתקת המאמר כולו), את בלוק תהליך העבודה בדף הבית ואת העתקת הפרומפט בעמוד Amir Bug Patterns.
 * writeText נקרא ישירות מתוך ה-onClick כדי לשמור על transient user activation,
 * שנדרשת בכל דפדפן (ב-Firefox ו-Safari בכל העתקה מחדש).
 * מקור: https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API#security_considerations
 */
import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * - compact: לשורת כותרת של חלון טרמינל.
 * - default: כפתור שקט ליד תוכן.
 * - large: כשההעתקה היא הפעולה העיקרית. גובה של 44px, נוח לאצבע, ורוחב מינימלי כדי שהכפתור לא יתכווץ כשהטקסט
 *   מתחלף ל"הועתק".
 */
const SIZES = {
  compact: {
    variant: "ghost",
    button:
      "h-6 gap-1.5 px-2 font-mono text-xs text-muted-foreground hover:text-primary",
    icon: "h-3.5 w-3.5",
  },
  default: {
    variant: "ghost",
    button: "gap-2 font-mono text-xs text-muted-foreground hover:text-primary",
    icon: "h-4 w-4",
  },
  large: {
    variant: "default",
    button: "h-11 min-w-44 gap-2 px-5 text-base font-bold",
    icon: "h-4 w-4",
  },
} as const;

export function CopyTextButton({
  text,
  label,
  title,
  size = "default",
}: {
  /** הטקסט שמועתק ללוח */
  text: string;
  /** מה שכתוב על הכפתור במצב הרגיל */
  label: string;
  /** הטקסט שמופיע במעבר עכבר (title) */
  title: string;
  size?: keyof typeof SIZES;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  // החיווי חוזר למצב הרגיל אחרי 2 שניות; ניקוי הטיימר מונע עדכון state אחרי unmount
  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  const handleCopy = async () => {
    try {
      // navigator.clipboard קיים רק ב-secure context (HTTPS או localhost);
      // מחוץ לזה הגישה עצמה זורקת, ולכן היא בתוך ה-try
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  };

  const Icon = status === "copied" ? Check : Copy;
  const shownLabel =
    status === "copied" ? "הועתק" : status === "error" ? "ההעתקה נכשלה" : label;

  return (
    <Button
      type="button"
      variant={SIZES[size].variant}
      size="sm"
      onClick={handleCopy}
      title={title}
      className={SIZES[size].button}
    >
      <Icon className={SIZES[size].icon} />
      <span aria-live="polite">{shownLabel}</span>
    </Button>
  );
}
