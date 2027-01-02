/**
 * הנתונים של עמוד Amir Bug Patterns שמגיעים ממקום אחר או נלקחים ממנו החוצה: שמות הבדיקות, שורת ההערה, הקישורים
 * לקומיטים ולקבצי הספרייה, והפרומפט שהמבקר מעתיק.
 * הקובץ נטען גם מ-scripts/check-seo.mjs, ולכן אין בו ייבוא ואין בו קומפוננטות.
 */

/**
 * שורת ההערה שבראש scripts/check-seo.mjs, כמו שהיא, בלי סימני ההערה. היא מצוטטת בעמוד כהוכחה, ולכן אסור
 * לה להתיישן: check-seo.mjs בודק שהיא עדיין כתובה בו עצמו, ונכשל אם שינו רק אחת משתיהן.
 */
export const SEO_CHECK_RULE_COMMENT =
  "מקור לכלל: amir-bug-patterns, claude-md-snippets/testing.md, כלל 1 (לבדוק דרך הממשק של הצרכן).";

/**
 * שלוש בדיקות מתוך tests/test_mcp_oauth.py ב-Markdown-Docs. שלושתן היו שם, ועברו, לפני הקומיט שתיקן את
 * הכפתור (COMMITS.consentFix).
 */
export const CONSENT_TESTS = {
  file: "tests/test_mcp_oauth.py",
  tests: [
    {
      name: "test_full_authorization_flow",
      meaning: "תהליך האישור המלא, מהרישום ועד השימוש הראשון",
    },
    {
      name: "test_denying_returns_the_client_to_its_callback",
      meaning: "מי שמסרב חוזר לאפליקציה שביקשה להתחבר",
    },
    {
      name: "test_consent_post_requires_a_trusted_origin",
      meaning: "אישור שנשלח מאתר זר נחסם",
    },
  ],
};

export const COMMITS = {
  /** Markdown-Docs: התיקון שהחזיר את הכפתור לחיים */
  consentFix:
    "https://github.com/amirbiron/Markdown-Docs/commit/a0781f9026b11ddc5a81afed1d946c70bdd6f3fc",
  /** האתר הזה: הבדיקה של מפת האתר. בקומיט הזה הקובץ עוד נקרא check-sitemap.mjs */
  sitemapCheck:
    "https://github.com/amirbiron/portfolio/commit/e80e7210b2b7d32aebcf22d6f8d1209fd29e4f09",
  /** amir-bug-patterns: השורה של Repo Sync Engine שנוסחה מחדש לפי מה שכותבים */
  triggerRewrite:
    "https://github.com/amirbiron/amir-bug-patterns/commit/92e475d297b032c155ae0c0af32f740e069385f4",
};

const LIBRARY = "https://github.com/amirbiron/amir-bug-patterns";

/** הקבצים שהסקשן "רוצים להשתמש בספרייה" מפנה אליהם (UseTheLibrary.tsx) */
export const LIBRARY_LINKS = {
  universal: `${LIBRARY}/blob/main/claude-md-snippets/universal.md`,
  critical: `${LIBRARY}/blob/main/claude-md-snippets/critical.md`,
  testing: `${LIBRARY}/blob/main/claude-md-snippets/testing.md`,
  recurring: `${LIBRARY}/blob/main/RECURRING-PATTERNS.md`,
  /** התיקייה כולה: קובץ לכל טכנולוגיה */
  stacks: `${LIBRARY}/tree/main/claude-md-snippets`,
};

/**
 * הפרומפט שהכפתור "העתקת הפרומפט" מעתיק, כמו שהוא, עם ירידות השורה. הוא נקרא אצל המבקר בלי העמוד הזה, ולכן
 * כל מה שהסוכן צריך כתוב בתוכו, כולל הקישור לספרייה ושמות הקבצים.
 */
export const LIBRARY_PROMPT = `בנה סט כללים לפרויקט הזה מתוך הספרייה ${LIBRARY}

1. קרא את האפיון של הפרויקט, ואת הקוד אם כבר יש. אם לא ברור באילו טכנולוגיות משתמשים, שאל אותי.
2. מהתיקייה claude-md-snippets קח את universal.md, critical.md ו-testing.md, ואת הקבצים של הטכנולוגיות שבפרויקט. אם הקוד או הממשק בעברית, קח גם את hebrew.md.
3. מ-RECURRING-PATTERNS.md קח רק דפוסים שרלוונטיים לפרויקט ועוד לא מכוסים במה שלקחת, וקצר כל אחד לכלל אחד.
4. הורד כללים, או חלקים מכללים, על טכנולוגיות שאין בפרויקט. אל תוריד כלל אבטחה או בדיקות רק כי הפיצ'ר עוד לא נבנה.
5. הראה לי מה הורדת ולמה. אחרי שאאשר, הוסף את התוצאה ל-CLAUDE.md (או ל-AGENTS.md) בלי למחוק מה שכבר כתוב שם, ובסוף שים קישור לספרייה.

אל תעתיק כלום מ-INTEGRATION.md. הוא מתאר את סדר העבודה של בעל הספרייה.`;
