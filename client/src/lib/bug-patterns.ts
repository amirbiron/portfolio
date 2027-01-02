/**
 * הנתונים של הסיפור בעמוד Amir Bug Patterns שמגיעים ממקום אחר: שמות הבדיקות, שורת ההערה והקישורים לקומיטים.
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
