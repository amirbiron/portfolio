/**
 * מידע על הפרויקטים — מקור יחיד לדף הבית ולעמודי הפרויקטים
 */
import type { BlogSlug } from "./blog";

export interface ProjectData {
  slug: string;
  title: string;
  /** תיאור קצר לכרטיס בדף הבית */
  description: string;
  /** תת-כותרת לעמוד הפרויקט */
  subtitle: string;
  /** תיאור מורחב לעמוד הפרויקט */
  fullDescription: string;
  /**
   * כל הטכנולוגיות, לעמוד הפרויקט. בלי מספרי גרסה (Next.js ולא Next.js 15): גרסה בתגית מתיישנת
   * בלי שמישהו ישים לב. גרסה של תקן, כמו OAuth 2.1, היא חלק מהשם ונשארת.
   */
  tech: string[];
  /**
   * הטכנולוגיות העיקריות בלבד, לכרטיס בדף הבית. הרשימה המלאה (tech) ארוכה מדי לכרטיס, והעין מדלגת עליה.
   * שדה חובה, כדי שפרויקט חדש לא ייכנס בלי בחירה.
   */
  cardTech: string[];
  /** תמונת כרטיס בדף הבית (URL חיצוני, נתיב מקומי מתוך client/public, או ריק) */
  image: string;
  /** מיקום התמונה בכרטיס — ברירת מחדל center */
  imagePosition?: string;
  /**
   * צילומי המסך לגלריה בעמוד הפרויקט. הראשון הוא זה שמוצג על הבמה כשהעמוד נפתח.
   * כולם נרשמים גם במפת האתר (vitePluginSeo ב-vite.config.ts), ולכן שם הקובץ ו-alt כתובים בשביל
   * גוגל תמונות ובשביל מי שגולש עם קורא מסך.
   * לפרויקט בלי צילומי מסך הרשימה ריקה, ואז העמוד מוצג בלי סקשן הצילומים.
   */
  screenshots: Screenshot[];
  /**
   * סיפור אינטראקטיבי שהעמוד נבנה סביבו, מיד אחרי הפתיחה. השדה הוא רק השם שלו: התוכן והקומפוננטה
   * נבחרים לפיו ב-projectStories (ProjectPage.tsx). הקובץ הזה נטען גם מ-vite.config.ts ומ-scripts/check-seo.mjs,
   * ולכן אין בו קומפוננטות.
   */
  story?: ProjectStory;
  /**
   * סקשן סיום משלו לעמוד, אחרי תרשים הארכיטקטורה ולפני הכפתורים שבתחתית. כמו ב-story, כאן רק השם, והקומפוננטה
   * נבחרת לפיו ב-projectClosings (ProjectPage.tsx).
   */
  closing?: ProjectClosing;
  mermaidDiagram: string;
  /**
   * קישור הדמו (או דף הנחיתה), שנפתח בלשונית חדשה. פרויקט בלי דמו פשוט בלי השדה,
   * ואז הכפתור לא מוצג בכלל: כפתור שלא מוביל לשום מקום נראה כמו אתר שלא נגמר.
   */
  demo?: string;
  demoLabel?: string;
  /** קישור לקוד, או לדף אחר לפי repoLabel. בלי השדה אין כפתור, כמו ב-demo */
  repo?: string;
  repoLabel?: string;
  /**
   * פוסט בבלוג על הפרויקט. הכפתור (Article) הוא קישור פנימי שנפתח באותה לשונית, בניגוד ל-demo ול-repo.
   * בלי השדה אין כפתור.
   */
  article?: BlogSlug;
  /**
   * פרויקט שנבנה ללקוח: הקוד שלו, ולכן אין לו קישור לקוד. בעמוד הפרויקט מוצג לו כפתור Code
   * שלחיצה עליו מציגה "קוד סגור - פרויקט ללקוח" (ClosedCodeButton ב-ProjectPage.tsx), כדי שמי שמחפש את הקוד
   * יקבל תשובה ולא כפתור חסר. לכפתור הדמו אין קשר לשדה הזה: הוא מוצג רק כשיש demo.
   */
  clientProject?: true;
  challenges: string[];
  features: string[];
  /**
   * עמוד צ'אט עם סוכן AI על הפרויקט. רק לפרויקט שיש לו סוכן בשרת
   * (server/agents.ts, לפי אותו slug) — בלי השדה אין כפתורי Ask AI ואין עמוד צ'אט.
   */
  askAi?: AskAiConfig;
}

/** הסיפורים שקיימים. שם שנוסף כאן בלי קומפוננטה ב-projectStories נכשל ב-pnpm check */
export type ProjectStory = "bug-patterns";

/** סקשני הסיום שקיימים. גם כאן, שם בלי קומפוננטה ב-projectClosings נכשל ב-pnpm check */
export type ProjectClosing = "use-bug-patterns";

export interface Screenshot {
  /** נתיב מתוך client/public, עם שם קובץ שמתאר את התמונה (לא השם האוטומטי של המכשיר) */
  src: string;
  /** מה רואים בתמונה, בעברית. מוצג כ-alt על הבמה, ברצועה ובמסך המלא */
  alt: string;
}

export interface AskAiConfig {
  /** פתיחת עמוד הצ'אט, אחרי "היי!": טקסט, שם מודגש, וטקסט שאחריו */
  intro: { before: string; highlight: string; after: string };
  /** שאלות לדוגמה שהמבקר יכול ללחוץ עליהן */
  suggestions: string[];
}

/**
 * הסדר כאן הוא סדר הכרטיסים בדף הבית בכל המסכים, וגם סדר כפתור "הפרויקט הבא" בעמוד הפרויקט.
 * בנייד דף הבית מציג בהתחלה רק את שני הראשונים (ראו useMobileReveal), ולכן CodeKeeper ו-myAgent בראש.
 */
export const projects: ProjectData[] = [
  {
    slug: "codekeeper",
    title: "CodeKeeper",
    description:
      "מקום לשמור קוד, מסמכים ופתקים, שסוכני AI מתחברים אליו, קוראים בו וכותבים בו. הבסיס לתיעוד חי של הפרויקט.",
    subtitle: "קוד, מסמכים ופתקים, שהסוכן שלך קורא ומעדכן",
    fullDescription:
      "CodeKeeper הוא WebApp (ובוט טלגרם) לשמירת קוד ומסמכי Markdown, עם לוחות פתקים, אוספים של קבצים וחיפוש סמנטי בקבצים שלך. דרך שרת MCP, סוכנים כמו Claude Code, Claude.ai ו-Gemini קוראים וכותבים בקבצים ובפתקים. הם מעדכנים מסמך תיעוד לכל נושא מורכב, כך שסשן חדש מתחיל מההחלטות שכבר התקבלו. הבוט מגבה ריפואים מגיטהאב לקובץ ZIP ומשחזר אותם בלחיצה.",
    tech: [
      "Python",
      "Flask",
      "Telegram Bot API",
      "GitHub API",
      "MongoDB",
      "Redis",
      "Docker",
      "OpenTelemetry",
      "Prometheus",
      "Grafana",
    ],
    cardTech: [
      "Python",
      "Flask",
      "MongoDB",
      "Telegram Bot API",
      "GitHub API",
    ],
    image: "/projects/codekeeper-card.webp",
    screenshots: [
      {
        src: "/projects/codekeeper-markdown-sticky-notes.jpg",
        alt: "מסמך Markdown ב-CodeKeeper עם בלוקי קוד ופתקים דביקים צבעוניים בצדדים",
      },
      {
        src: "/projects/codekeeper-telegram-bot-menu.jpg",
        alt: "בוט הטלגרם של CodeKeeper: תפריט להוספת קוד חדש ולהצגת הקבצים השמורים",
      },
      {
        src: "/projects/codekeeper-telegram-github-menu.jpg",
        alt: "תפריט GitHub בבוט של CodeKeeper: בחירת ריפו, העלאת קבצים, גיבוי ושחזור",
      },
      {
        src: "/projects/codekeeper-markdown-table-of-contents.jpg",
        alt: "מסמך Markdown ב-CodeKeeper עם תוכן עניינים צף וטבלת צבעים",
      },
    ],
    mermaidDiagram: `flowchart TB
  subgraph Clients["לקוחות"]
    direction LR
    TG["Telegram"]
    WB["Web Browser"]
    AG["AI Agents<br/>Claude Code · Claude.ai · Gemini"]
  end

  subgraph Services["Render"]
    direction LR
    BOT["Telegram Bot · Oregon<br/>handlers · AI Advisor<br/>single-instance lock"]
    WEB["Flask WebApp · Oregon<br/>notes · threads · reminders<br/>semantic search · observability"]
    MCP["MCP Server · Frankfurt<br/>tools · FIFO write queue<br/>privacy gate · Agent Primer"]
  end

  MONGO[("MongoDB Atlas · Frankfurt<br/>files · notes · vectors")]

  subgraph External["External"]
    direction LR
    GH["GitHub"]
    GD["Google Drive"]
    GEM["Gemini<br/>embeddings · LLM"]
    PUSH["Web Push"]
  end

  subgraph Ops["Docs & Monitoring"]
    direction LR
    GHA["GitHub Actions<br/>docs build + sections export"]
    MON["Monitoring<br/>Sentry · PostHog"]
  end

  TG --> BOT
  WB --> WEB
  AG --> MCP
  BOT --> MONGO
  WEB --> MONGO
  MCP --> MONGO
  BOT --> GH
  MCP --> GH
  WEB --> GD
  BOT --> GEM
  WEB --> GEM
  WEB --> PUSH
  GHA --> WEB
  Services -.-> MON`,
    demo: "https://codekeeper-webapp.onrender.com",
    repo: "https://github.com/amirbiron/CodeBot",
    challenges: [
      "פרסור של Markdown, כך שהסוכן מקבל את רשימת הכותרות עם הגודל בבתים של כל סעיף, וקורא רק את הסעיף שהוא צריך, גם ממסמך של 100KB.",
      "חיפוש סמנטי בעברית: חיתוך קבצים לפי תקציב בבתים, כי מודל האמבדינג חותך בשקט כל מה שעובר את המגבלה. בנוסף יש סינון של קטעים \"מספריים\", שהסף שלו כויל על כל הקטעים בפרודקשן.",
      "ערכות עיצוב מיובאות: מיפוי של ערכות VS Code לטוקנים של הממשק של CodeKeeper",
    ],
    features: [
      "תיעוד חי לפי נושא: מסמכים שהסוכן קורא לפני עבודה ומעדכן עם הממצאים",
      "הוראות לסוכן (פריימר) שמגיעות לכל סשן חדש של Claude Code תוך דקה מהעריכה",
      "לוחות פתקים בכתב יד, עם Markdown מלא, תזכורות והתראות פוש",
      "שרשורי תגובות על פתקים בין המשתמש לסוכן, עם התראה בשני הכיוונים",
      // התו \u200E (LRM) לפני ".md": בלעדיו הנקודה, שיושבת בין מילה עברית לאנגלית, מקבלת את כיוון הפסקה (RTL) ומוצגת כ-"md."
      "תצוגת Markdown מלאה למסמכי \u200E.md עם סימניות ותוכן עניינים צף לניווט נוח ומהיר",
      "ייצוא Markdown ל-HTML מעוצב",
      "ייבוא ערכות עיצוב בפורמט של VS Code",
      "היסטוריית גרסאות מלאה לכל קובץ",
      "גיבוי אוטומטי של כל הקבצים, הפתקים והאוספים לשרת או ל-Google Drive",
      "גיבוי ריפואים מגיטהאב ל-ZIP, שחזור, ויצירת ריפו חדש מ-ZIP",
    ],
    askAi: {
      intro: {
        before: "אני סוכן ה-AI של אמיר. אני יודע הכל על",
        highlight: "CodeKeeper",
        after: "— פרויקט הדגל שלו.",
      },
      suggestions: [
        "מה הפרויקט הזה עושה?",
        "איזה טכנולוגיות נמצאות בשימוש?",
        "מה האתגר הטכני הגדול ביותר?",
      ],
    },
  },
  {
    slug: "myagent",
    title: "myAgent",
    clientProject: true,
    description:
      "סוכן מכירות אישי לוואטסאפ וטלגרם — מנהל בשבילך שיחות התעניינות כשאתה לא זמין",
    subtitle: "סוכן AI אישי לוואטסאפ וטלגרם עם בסיס ידע אישי ודשבורד ניהול",
    fullDescription:
      "סוכן AI אישי שמנהל בשבילך שיחות מכירה והתעניינות בוואטסאפ ובטלגרם, כשאתה לא זמין לענות בעצמך — מבוסס על בסיס ידע שאתה מכניס ועל הטון שלך. Listener נפרד לכל ערוץ נכנס לאותו backend, השיחות מופרדות לפי ערוץ.",
    tech: [
      "FastAPI",
      "MongoDB",
      "Node.js",
      "whatsapp-web.js",
      "Telethon",
      "Next.js",
      "Tailwind",
      "Gemini",
      "Claude",
      "Render",
    ],
    cardTech: [
      "FastAPI",
      "MongoDB",
      "whatsapp-web.js",
      "Telethon",
      "Gemini / Claude",
    ],
    image: "/projects/myagent-card.webp",
    screenshots: [
      {
        src: "/projects/myagent-system-prompt-settings.jpg",
        alt: "מסך ההגדרות של myAgent עם עריכת הסיסטם פרומפט של הסוכן",
      },
    ],
    mermaidDiagram: `graph TB
    subgraph Users["משתמשים"]
        Customer["Customer - WhatsApp / Telegram"]
        Owner["Owner - Dashboard"]
    end
    subgraph Listeners["Listeners"]
        WAListener["WhatsApp Listener - Node.js + whatsapp-web.js"]
        TGListener["Telegram Listener - Python + Telethon"]
    end
    subgraph Backend["FastAPI Backend"]
        Webhook["Webhook Endpoint - WEBHOOK_SECRET"]
        Router["Channel-aware Router"]
        AgentCore["Agent Core - Conversation Engine"]
        RAG["RAG over Personal KB"]
        Notifier["Telegram Notifier"]
    end
    subgraph Models["LLM Backends"]
        Gemini["Gemini 2.5 Pro"]
        Claude["Claude Sonnet"]
    end
    subgraph Dashboard["Next.js Dashboard"]
        Toggle["Availability Toggle"]
        Chats["Live Chats - Takeover"]
        KBEditor["Knowledge Base Editor"]
    end
    subgraph Storage["Storage"]
        Mongo[("MongoDB - sessions, kb, messages")]
        Disks[("Persistent Disks - WA/TG sessions")]
    end
    Customer --> WAListener
    Customer --> TGListener
    WAListener --> Webhook
    TGListener --> Webhook
    Webhook --> Router
    Router --> AgentCore
    AgentCore --> RAG
    RAG --> Mongo
    AgentCore --> Gemini
    AgentCore --> Claude
    AgentCore --> Notifier
    Notifier --> Owner
    Owner --> Dashboard
    Dashboard --> Backend
    WAListener --> Disks
    TGListener --> Disks`,
    challenges: [
      "האזנה במקביל לשני ערוצים (WhatsApp + Telegram) עם הפרדת context לכל שיחה",
      "החלפת מודלים (Gemini / Claude) דרך משתנה סביבה ללא שינוי קוד",
      "אבטחה דו-שכבתית — WEBHOOK_SECRET בין listeners ל-backend ו-DASHBOARD_TOKEN ל-API",
      "שמירת סשנים של WhatsApp ו-Telegram על Persistent Disks כדי לשרוד restarts ב-Render",
    ],
    features: [
      "Listener נפרד ל-WhatsApp ול-Telegram (חשבון אישי, לא בוט) שמזין אותו backend",
      "הפרדת שיחות לפי ערוץ — אותו איש קשר בשני ערוצים = שתי שיחות נפרדות",
      "תמיכה ב-2 מודלים (Gemini 2.5 Pro / Claude Sonnet) בלחיצת משתנה סביבה",
      "RAG פשוט מבסיס ידע אישי שמזין המשתמש",
      "דשבורד Next.js עם מתג זמין/לא זמין, צפייה והתערבות בשיחות וניהול בסיס הידע",
      "התראות טלגרם בזמן אמת על כל מענה — אפשרות לקפוץ ולהשתלט על השיחה",
      "פריסה כשלושה שירותים נפרדים ב-Render עם Persistent Disks",
    ],
  },
  {
    slug: "ai-business-bot",
    title: "AI Business Chatbot",
    description:
      "בוט שלומד את העסק שלך, עונה ללקוחות 24/7, ומציע תורים אוטומטית + פאנל ווב לניהול",
    subtitle: "צ'אטבוט AI לשירות לקוחות 24/7 עם זימון תורים ופאנל ניהול",
    fullDescription:
      "בוט AI שלומד את העסק שלך ועונה ללקוחות 24/7 בטלגרם. כולל מערכת RAG (Retrieval-Augmented Generation) עם 3 שכבות LLM, זימון תורים אוטומטי, מצב חופשה, שעות פעילות עם לוח חגים ישראלי, ופאנל ניהול מלא.",
    tech: [
      "Python",
      "Flask",
      "HTMX",
      "OpenAI API",
      "FAISS",
      "SQLite",
      "Telegram Bot API",
    ],
    cardTech: [
      "Python",
      "Flask",
      "OpenAI API",
      "FAISS",
      "Telegram Bot API",
    ],
    image: "/projects/ai-business-bot-card.webp",
    screenshots: [
      {
        src: "/projects/ai-business-chatbot-telegram-chat.jpg",
        alt: "שיחה בטלגרם עם AI Business Chatbot: הבוט שולח ללקוח כתובת ודרכי הגעה ומציע שאלות המשך",
      },
      {
        src: "/projects/ai-business-chatbot-admin-panel.jpg",
        alt: "פאנל הניהול של AI Business Chatbot: יומן שיחות ובקשות מעבר לנציג אנושי",
      },
    ],
    mermaidDiagram: `graph TB
    subgraph Users["משתמשים"]
        Customer["Telegram User - Customer"]
        Admin["Admin - Business Owner"]
    end
    subgraph TelegramBot["Telegram Bot"]
        TBot["python-telegram-bot v20+"]
        Commands["/start /help /stop /subscribe"]
        Buttons["Price List, Book Appointment, Location, Talk to Agent"]
    end
    subgraph AdminPanel["Admin Panel - Flask + HTMX"]
        Dashboard["Dashboard"]
        KBManager["Knowledge Base Manager"]
        LiveChat["Live Chat Interface"]
        ApptManager["Appointments"]
        Broadcast["Broadcast Messages"]
    end
    subgraph RAGPipeline["RAG Pipeline"]
        Chunker["Chunker - Hebrew-aware"]
        Embeddings["Embeddings - text-embedding-3-small"]
        VectorStore["FAISS Vector Store"]
        RAGEngine["RAG Orchestrator"]
    end
    subgraph LLMLayer["LLM - 3 Tier"]
        LayerA["Layer A - System and Behavior"]
        LayerB["Layer B - Context and RAG"]
        LayerC["Layer C - Quality Check"]
    end
    subgraph Services["Services"]
        RateLimiter["Rate Limiter"]
        LiveChatSvc["Live Chat - Agent Takeover"]
        Vacation["Vacation Mode"]
        BizHours["Business Hours + Israeli Holidays"]
    end
    subgraph Storage["Storage"]
        SQLite[("SQLite - kb_entries, conversations, appointments, settings")]
    end
    subgraph External["External"]
        OpenAI["OpenAI API"]
        TelegramAPI["Telegram Bot API"]
    end
    Customer --> TBot
    Admin --> AdminPanel
    TBot --> RateLimiter
    RateLimiter --> LiveChatSvc
    LiveChatSvc --> Vacation
    Vacation --> RAGEngine
    RAGEngine --> Chunker
    RAGEngine --> Embeddings
    RAGEngine --> VectorStore
    RAGEngine --> LLMLayer
    LayerA --> LayerB
    LayerB --> LayerC
    Embeddings --> OpenAI
    LLMLayer --> OpenAI
    TBot --> TelegramAPI
    KBManager --> RAGEngine
    AdminPanel --> SQLite
    RAGEngine --> SQLite`,
    demo: "https://t.me/ai_business2U_bot",
    repo: "https://amirbiron.github.io/ChatBotLanding/",
    repoLabel: "Landing Page",
    challenges: [
      "מערכת RAG עם 3 שכבות LLM — התנהגות, הקשר, ובקרת איכות",
      "Chunker מותאם לעברית עם tiktoken",
      "מעבר חי בין בוט AI לנציג אנושי (Agent Takeover)",
      "לוח חגים ישראלי לשעות פעילות אוטומטיות",
    ],
    features: [
      "מענה AI 24/7 מבוסס בסיס ידע של העסק",
      "זימון תורים אוטומטי עם תזכורות",
      "מצב Live Chat — העברה לנציג אנושי",
      "מצב חופשה עם הודעה אוטומטית",
      "Broadcast — שליחת הודעות מרוכזות לכל המשתמשים",
      "פאנל ניהול מלא עם HTMX",
    ],
  },
  {
    slug: "fb-leads-scanner",
    title: "FB Leads Scanner",
    clientProject: true,
    description:
      "בוט שסורק קבוצות פייסבוק ושולח לך פוסטים שאתה מחשיב ללידים + פאנל ווב לניהול",
    subtitle: "סורק קבוצות פייסבוק אוטומטי עם סיווג AI + פאנל ניהול",
    fullDescription:
      "סורק אוטומטי שעובר על קבוצות פייסבוק, מזהה פוסטים שרלוונטיים כלידים באמצעות AI, ושולח התראות לטלגרם. כולל פאנל ווב מלא לניהול קבוצות, מילות מפתח, הגדרות סריקה, ודשבורד סטטיסטיקות.",
    tech: [
      "Python",
      "Flask",
      "Playwright",
      "OpenAI API",
      "SQLite",
      "Telegram Bot API",
    ],
    cardTech: [
      "Python",
      "Flask",
      "Playwright",
      "OpenAI API",
      "Telegram Bot API",
    ],
    image: "/projects/fb-leads-scanner-card.webp",
    screenshots: [
      {
        src: "/projects/fb-leads-scanner-scan-status.jpg",
        alt: "פאנל FB Leads Scanner: סטטוס הסריקה, מספר הפוסטים שנסרקו והלידים שנמצאו",
      },
      {
        src: "/projects/fb-leads-scanner-admin-menu.jpg",
        alt: "תפריט הניהול של FB Leads Scanner: קבוצות פייסבוק, מילות מפתח, פרומפט AI ושעות שקטות",
      },
    ],
    mermaidDiagram: `graph TB
    subgraph Users["משתמשים"]
        Owner["Bot Owner - Telegram"]
        WebAdmin["Web Admin"]
    end
    subgraph MainLoop["Main Scan Loop"]
        Scheduler["Scheduler - Every N minutes"]
        QuietHours["Quiet Hours Check"]
    end
    subgraph Scraper["Scraper - Playwright"]
        Browser["Headless Chromium"]
        PostExtractor["Post Extractor - DOM Parsing"]
    end
    subgraph FilterPipeline["Filter Pipeline"]
        Dedup["Deduplication"]
        AgeFilter["Age Filter"]
        BlockedUsers["Blocked Users"]
        PreFilter["Pre-Filter Keywords"]
    end
    subgraph Classifier["AI Classifier"]
        BatchClassify["Batch Classification - 5 posts/request"]
        ModelFallback["Fallback: gpt-4.1-mini to gpt-4o-mini"]
    end
    subgraph WebPanel["Web Panel - Flask"]
        Dashboard["Scan Status Dashboard"]
        Settings["Groups, Keywords, AI Prompt, Quiet Hours"]
    end
    subgraph Storage["Storage"]
        SQLite[("SQLite - seen_posts, sent_leads, groups, keywords")]
    end
    subgraph External["External"]
        Facebook["Facebook - m.facebook.com"]
        OpenAI["OpenAI API"]
        TelegramAPI["Telegram Bot API"]
    end
    Owner --> TelegramAPI
    WebAdmin --> WebPanel
    Scheduler --> QuietHours
    QuietHours --> Scraper
    Browser --> Facebook
    PostExtractor --> FilterPipeline
    Dedup --> AgeFilter
    AgeFilter --> BlockedUsers
    BlockedUsers --> PreFilter
    PreFilter --> Classifier
    BatchClassify --> OpenAI
    BatchClassify --> ModelFallback
    Classifier --> TelegramAPI
    WebPanel --> SQLite
    Scraper --> SQLite
    Classifier --> SQLite`,
    demo: "https://amirbiron.github.io/Landing_FB_Lids/",
    demoLabel: "Landing Page",
    challenges: [
      "Scraping של פייסבוק עם Playwright וחסימת משאבים לחיסכון בזיכרון",
      "מערכת Deduplication חוצת-קבוצות (post_id hash + content_hash)",
      "סיווג AI ב-Batch (5 פוסטים לבקשה) עם Fallback בין מודלים",
      "ריצה על 512MB RAM ב-Render עם ניהול זיכרון אופטימלי",
    ],
    features: [
      "סריקה אוטומטית לפי לוח זמנים + שעות שקט",
      "סיווג AI חכם עם prompt מותאם לכל סוג ליד",
      "פאנל ווב מלא — סטטיסטיקות, קבוצות, מילות מפתח, חסימות",
      "התראות טלגרם עם מילות Hot Word",
      "פילטר מרובה שלבים — גיל, כפילויות, מילות חסימה",
    ],
  },
  {
    slug: "leadsflow",
    title: "LeadsFlow",
    clientProject: true,
    description:
      "מערכת ניהול תקשורת ולידים רב-ערוצית — מייל, וואטסאפ, מסנג'ר ואינסטגרם בתיבה אחת עם טיוטות AI",
    subtitle: "Inbox מאוחד לכל ערוצי הלידים עם סיווג AI וטיוטת תשובה אוטומטית",
    fullDescription:
      "מערכת SaaS שמרכזת לבעל העסק מקום אחד לכל הפניות הנכנסות — מהמייל, מהוואטסאפ, ממסנג'ר ומהאינסטגרם — מסווגת אוטומטית כל הודעה, ומכינה טיוטת תשובה מתאימה כדי שבעל העסק רק יאשר וישלח. כוללת התראות טלגרם בזמן אמת על לידים חמים.",
    tech: [
      "FastAPI",
      "SQLAlchemy",
      "PostgreSQL + pgvector",
      "Claude",
      "OpenAI Embeddings",
      "Green API",
      "Meta Cloud API",
      "Next.js",
      "Tailwind",
      "shadcn/ui",
      "APScheduler",
      "Render",
      "Supabase",
    ],
    cardTech: [
      "FastAPI",
      "Next.js",
      "PostgreSQL",
      "Claude",
      "Meta Cloud API",
    ],
    image: "/projects/leadsflow-card.webp",
    screenshots: [
      {
        src: "/projects/leadsflow-unified-inbox.jpg",
        alt: "תיבה מאוחדת ב-LeadsFlow לפניות ממייל, WhatsApp, Messenger ו-Instagram, עם טיוטות תשובה",
      },
    ],
    mermaidDiagram: `graph TB
    subgraph Channels["ערוצי כניסה"]
        Email["Email"]
        WA["WhatsApp"]
        Messenger["Messenger"]
        Instagram["Instagram"]
    end
    subgraph Adapters["Provider Adapters"]
        WAAdapter["WhatsApp Adapter - Green API / Meta Cloud"]
        MetaAdapter["Meta Adapter - Messenger + Instagram"]
        EmailAdapter["Email Adapter"]
    end
    subgraph Backend["FastAPI Backend (Async)"]
        Ingest["Ingest Pipeline"]
        Classifier["Claude Haiku - Classifier + Lead Score"]
        Drafter["Claude Sonnet - Draft Reply"]
        FAQ["FAQ Semantic Search"]
        Scheduler["APScheduler - Follow-up"]
        TenantGuard["Multi-tenant Guard + Fernet"]
    end
    subgraph Storage["Storage"]
        Postgres[("Postgres + pgvector - tenants, leads, messages, faq")]
    end
    subgraph Notify["Notify"]
        TGBot["Telegram Bot - inline Send button"]
    end
    subgraph Frontend["Next.js 15 Dashboard"]
        Inbox["Unified Inbox"]
        LeadView["Lead Detail + Draft"]
        Settings["Settings - FAQ, Channels, Templates"]
    end
    Email --> EmailAdapter
    WA --> WAAdapter
    Messenger --> MetaAdapter
    Instagram --> MetaAdapter
    EmailAdapter --> Ingest
    WAAdapter --> Ingest
    MetaAdapter --> Ingest
    Ingest --> TenantGuard
    TenantGuard --> Classifier
    Classifier --> Drafter
    Drafter --> FAQ
    FAQ --> Postgres
    Classifier --> Postgres
    Drafter --> Postgres
    Drafter --> TGBot
    Scheduler --> Postgres
    Scheduler --> TGBot
    Frontend --> Backend`,
    challenges: [
      "Multi-tenant ברמת ה-DB עם הצפנת credentials של ספקים חיצוניים (Fernet)",
      "שכבת Adapter אחידה ל-WhatsApp שמאפשרת מעבר Green API ↔ Meta Cloud API בלי לגעת בקוד העסקי",
      "חיפוש סמנטי ב-FAQ עם pgvector + OpenAI embeddings כדי לענות גם על שאלות מנוסחות אחרת",
      "Lead Score וסיווג מהיר עם Claude Haiku, וטיוטת תשובה איכותית עם Claude Sonnet — איזון עלות/איכות",
      "Follow-up אוטומטי עם APScheduler שמזהה לידים שלא ענו אליהם בזמן",
    ],
    features: [
      "דשבורד מאוחד לכל הערוצים — מייל, WhatsApp, Messenger ו-Instagram",
      "סיווג חכם של פניות עם Claude Haiku — חם/פושר/קר, לקוח קיים, שאלה, ספאם + Lead Score",
      "טיוטת תשובה אוטומטית עם Claude Sonnet בטון של העסק וההיסטוריה של הלקוח",
      "התראות טלגרם בזמן אמת עם כפתור 'שלח' inline — סגירה מלאה מהנייד תוך שניות",
      "בסיס ידע (FAQ) עם חיפוש סמנטי (pgvector + OpenAI embeddings)",
      "Adapter אחיד ל-WhatsApp — מעבר חופשי בין Green API ל-Meta Cloud API",
      "Multi-tenant מלא עם בידוד ב-DB והצפנת credentials (Fernet)",
      "Follow-up אוטומטי לבעל העסק או ללקוח עצמו",
      "Alembic migrations מסודרות + Postgres עם pgvector",
      "דשבורד Next.js 15 + React 19, RTL בעברית מלא",
    ],
  },
  {
    slug: "contentflow",
    title: "ContentFlow",
    clientProject: true,
    description:
      "מחולל תוכן שיווקי לעסקים — יוצר פוסטים בעברית בסגנון שלך לפי דוגמאות שסיפקת",
    subtitle: "מחולל פוסטים שיווקיים בעברית עם פרופיל עסק וניתוח דוגמאות סגנון",
    fullDescription:
      "מערכת SaaS שיוצרת פוסטים שיווקיים בעברית עבור בעלי עסקים, על בסיס פרופיל מותאם והדוגמאות שהלקוח סיפק — כדי שכל פוסט יישמע 'ממש כמוהם' ולא כמו AI גנרי.",
    tech: [
      "FastAPI",
      "MongoDB",
      "Claude",
      "Prompt Caching",
      "Jinja2",
      "Alpine.js",
      "Tailwind",
      "Render",
    ],
    cardTech: [
      "FastAPI",
      "MongoDB",
      "Claude",
      "Alpine.js",
    ],
    image: "/projects/contentflow-card.webp",
    screenshots: [
      {
        src: "/projects/Screenshot_20260523_223347_Chrome.jpg",
        alt: "יצירת תוכן ב-ContentFlow: בחירה מתוך שמונה סוגי פוסטים, כמו טיפ מקצועי, המלצת לקוח והשקת מוצר",
      },
      {
        src: "/projects/Screenshot_20260523_223356_Chrome.jpg",
        alt: "טופס יצירת פוסט ב-ContentFlow: נושא, אורך, רשת חברתית והנחיות נוספות",
      },
    ],
    mermaidDiagram: `graph TB
    subgraph User["משתמש"]
        Owner["בעל העסק"]
    end
    subgraph Onboarding["Onboarding"]
        Wizard["Onboarding Wizard"]
        StyleAnalyzer["Style Analyzer - דוגמאות תוכן"]
    end
    subgraph Backend["FastAPI Backend"]
        Auth["Auth - bcrypt + Cookie Sessions"]
        ProfileSvc["Business Profile Service"]
        Generator["Content Generator"]
    end
    subgraph LLM["LLM Layer"]
        Claude["Claude Sonnet 4.6"]
        Cache["Prompt Caching - Profile + Templates"]
    end
    subgraph Storage["MongoDB"]
        Users[("users")]
        Profiles[("business_profiles")]
        Posts[("generated_posts")]
    end
    subgraph UI["UI - Hebrew RTL"]
        Landing["Landing"]
        Signup["Signup / Login"]
        Dashboard["Dashboard - Generate Post"]
    end
    Owner --> UI
    UI --> Auth
    Owner --> Wizard
    Wizard --> StyleAnalyzer
    StyleAnalyzer --> ProfileSvc
    ProfileSvc --> Profiles
    Dashboard --> Generator
    Generator --> Cache
    Cache --> Claude
    Generator --> Posts
    Auth --> Users`,
    challenges: [
      "ניתוח דוגמאות תוכן של הלקוח כדי לזקק את סגנון הכתיבה — לא רק טון, גם מבנה משפט ואורך",
      "Prompt Caching של פרופיל העסק והתבניות עם Claude Sonnet 4.6 — חיסכון דרמטי בעלות וזמן",
      "בידוד מלא של נתוני לקוחות (users collection, bcrypt, cookie sessions) במערכת רב-משתמשית",
      "Design System אחיד בעברית עם RTL מלא — landing, signup, login ו-dashboard לפי טוקנים זהים",
      "תשתית בדיקות עם pytest + mongomock-motor — הרצה ללא Mongo חי",
    ],
    features: [
      "Onboarding שמלמד את המערכת על העסק — תחום, קהל יעד, טון דיבור",
      "ניתוח דוגמאות תוכן שהלקוח מספק לזיקוק הסגנון",
      "פרופיל עסק מתמשך — כל פוסט עתידי נשען עליו ללא הסבר מחדש",
      "יצירת תוכן עם Claude Sonnet 4.6 + Prompt Caching — מהיר וזול",
      "מערכת Auth רב-משתמשית עם bcrypt ו-cookie sessions",
      "UI בעברית עם Design System אחיד ו-RTL מלא",
      "תשתית בדיקות עם pytest + mongomock-motor",
    ],
  },
  {
    slug: "offerflow",
    title: "OfferFlow",
    clientProject: true,
    description:
      "מחולל הצעות מחיר וחוזים ב-AI — מתיאור חופשי ל-PDF ממותג ב-60 שניות, עם חתימה דיגיטלית ו-tracking",
    subtitle: "מחולל הצעות מחיר וחוזים בעברית עם AI, חתימה דיגיטלית ומעקב פתיחה",
    fullDescription:
      "מערכת SaaS בעברית שמייצרת הצעות מחיר מקצועיות ב-PDF עבור עסקי שירות תוך 60 שניות — עם AI שמנסח את הטקסט, מילוי חכם מתיאור חופשי (Quick AI), חתימה דיגיטלית בעמוד הציבורי ומעקב על מתי הלקוח פתח את ההצעה.",
    tech: [
      "FastAPI",
      "Python",
      "MongoDB",
      "Claude",
      "Prompt Caching",
      "WeasyPrint",
      "Jinja2",
      "Tailwind",
      "Alpine.js",
      "Cloudflare R2",
      "Render",
    ],
    cardTech: [
      "Python",
      "FastAPI",
      "MongoDB",
      "Claude",
      "WeasyPrint",
    ],
    image: "/projects/offerflow-card.webp",
    screenshots: [
      {
        src: "/projects/offerflow-price-quote.jpg",
        alt: "הצעת מחיר שנוצרה ב-OfferFlow, עם פירוט פריטים, סכום לתשלום, חתימה וכפתור אישור",
      },
    ],
    mermaidDiagram: `graph TB
    subgraph Owner["בעל העסק"]
        QuickAI["Quick AI - תיאור חופשי"]
        Editor["Editor - Split-View"]
    end
    subgraph Backend["FastAPI Backend"]
        AIParser["AI Parser - free text to JSON"]
        QuoteSvc["Quote Service - חישובי מע״מ + מספור"]
        CatalogSvc["Catalog Service"]
        Wording["AI Wording - פתיח / סיום / תיאור פריט"]
        Tracker["View / Sign Tracker"]
        Notifier["Notifier - Email + WA Deep Link"]
    end
    subgraph LLM["LLM"]
        Claude["Claude Sonnet 4.6"]
        Cache["Prompt Caching - Business Profile + Templates"]
    end
    subgraph PDF["PDF Pipeline"]
        Jinja["Jinja2 - HTML Template"]
        Weasy["WeasyPrint - RTL + Hebrew Fonts"]
        R2["Cloudflare R2 - PDF Storage"]
    end
    subgraph Public["Public View"]
        PublicPage["/q/token - Interactive Page"]
        Sign["Canvas Signature"]
        Accept["Accept / Reject Buttons"]
    end
    subgraph Storage["MongoDB"]
        Quotes[("quotes + revisions")]
        Catalog[("catalog")]
        Events[("view_events")]
    end
    Owner --> QuickAI
    QuickAI --> AIParser
    AIParser --> Cache
    Cache --> Claude
    AIParser --> Editor
    Editor --> QuoteSvc
    QuoteSvc --> Wording
    Wording --> Cache
    QuoteSvc --> Jinja
    Jinja --> Weasy
    Weasy --> R2
    QuoteSvc --> Quotes
    CatalogSvc --> Catalog
    Editor --> CatalogSvc
    QuoteSvc --> Notifier
    Notifier --> PublicPage
    PublicPage --> Sign
    PublicPage --> Accept
    PublicPage --> Tracker
    Tracker --> Events
    Tracker --> Notifier`,
    challenges: [
      "Quick AI — המרת תיאור חופשי בעברית ל-JSON מובנה עם פרטי לקוח, פריטים, פתיח, סיום ותנאי תשלום",
      "הפקת PDF בעברית עם WeasyPrint — RTL מלא, ערבוב עברית-אנגלית-מספרים נכון (unicode-bidi), web fonts (Heebo / Assistant)",
      "Prompt Caching של פרופיל העסק והתבניות — חיסכון 70-80% מעלות ה-AI",
      "עמוד צפייה ציבורי אינטראקטיבי (לא PDF סטטי) עם חתימה דיגיטלית canvas ו-tracking מלא של זמן קריאה",
      "בדיקת WCAG (AA/AAA) בזמן אמת ל-9 פלטות צבע סמנטיות — מונע בחירת קומבינציות לא קריאות",
      "ניהול גרסאות (Revisions) של הצעה עם שכפול ומעקב גרסאות קודמות",
    ],
    features: [
      "Quick AI — מתיאור חופשי להצעה מלאה ב-JSON מובנה",
      "עורך עם תצוגה חיה (Split-View) של ה-PDF",
      "הפקת PDF ממותג בעברית עם WeasyPrint — RTL, צבעי מותג, לוגו וחתימה",
      "חישובי מע\"מ, הנחות, מטבע, תוקף ומספור הצעות אוטומטי (QT-2026-0001)",
      "AI לניסוח פתיח, סיום ותיאור פריט 'מקטן למקצועי'",
      "קטלוג שירותים — CRUD מלא עם מחירים ויחידות (פריט/שעה/יום/פרויקט)",
      "עמוד צפייה ציבורי (/q/{token}) עם כפתורי אישור/דחייה/הורד PDF וחתימה דיגיטלית canvas",
      "Tracking מלא — מתי נפתח, מאיזה IP, כמה זמן נקרא, מתי נחתם",
      "שליחה ב-Email וב-WhatsApp Deep Link מוכן (wa.me)",
      "Onboarding 5 שלבים — מיתוג, קטלוג, תיק עבודות, ברירות מחדל, הוכחה חברתית",
      "9 פלטות צבע סמנטיות + בדיקת WCAG בזמן אמת",
      "גרסאות (Revisions) של הצעה — שכפול ומעקב",
      "Prompt Caching — חיסכון 70-80% בעלות ה-AI",
      "דשבורד KPIs — sent, viewed, accepted, conversion rate, פעילות אחרונה",
    ],
  },
  {
    slug: "mentoros",
    title: "MentorOS",
    clientProject: true,
    description:
      "מנטור אישי מבוסס AI עם זיכרון ארוך טווח — מזהה דפוסים, מנתח החלטות ומלווה צמיחה אישית",
    subtitle:
      "מנטור AI אישי עם זיכרון סמנטי, ניתוח החלטות מובנה וזיהוי דפוסי חשיבה",
    fullDescription:
      "MentorOS הוא מנטור אישי שזוכר אותך — כל שיחה מחלצת זיכרונות (ערכים, פחדים, דפוסים, מטרות) ושומרת אותם כוקטורים ב-pgvector. במקום צ'אטבוט חסר הקשר, המנטור מזהה חזרות מעגליות בחשיבה, מציע עדשות קוגניטיביות חלופיות ומנתח החלטות מכמה זוויות. כולל תהליך הכרות מובנה, מודולי העמקה ב-6 תחומים, רפלקציה שבועית, וייבוא שיחות מ-ChatGPT/Claude/Gemini — מערכת שלמה לליווי צמיחה אישית.",
    tech: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "FastAPI",
      "PostgreSQL",
      "pgvector",
      "Google Gemini API",
      "OpenAI Embeddings",
      "Zustand",
      "React Query",
    ],
    cardTech: [
      "Next.js",
      "FastAPI",
      "PostgreSQL",
      "pgvector",
      "Gemini",
    ],
    image: "/projects/mentoros-card.webp",
    screenshots: [
      {
        src: "/projects/mentoros_memory.jpg",
        alt: "מנהל הזיכרון של MentorOS: תובנות שנשמרו מהשיחות, עם רמת ביטחון לכל אחת",
      },
      {
        src: "/projects/mentoros_profile.jpg",
        alt: "עמוד הפרופיל ב-MentorOS: ערכים, חוזקות, דפוסים ומטרות של המשתמש",
      },
      {
        src: "/projects/mentoros_dashboard.jpg",
        alt: "דף הבית של MentorOS: שיחה חדשה, רפלקציה שבועית וזיכרונות אחרונים",
      },
    ],
    mermaidDiagram: `graph TD
    User[משתמש] --> NextJS[Next.js 16 Frontend]

    NextJS -->|JWT + Axios| FastAPI[FastAPI Backend]

    FastAPI --> Auth[Auth Layer<br/>JWT + Refresh Tokens]
    FastAPI --> Chat[Chat Engine]
    FastAPI --> Decisions[Decision Room]
    FastAPI --> DeepDive[Deep Dive Modules]
    FastAPI --> Reflections[Weekly Reflections]
    FastAPI --> Import[AI Import Parser]

    Chat --> MemoryRetrieval[Memory Retrieval<br/>Cosine Similarity]
    Chat --> LoopDetector[Loop Detector<br/>Cross-Session Similarity]
    Chat --> QualityGuard[Quality Guard<br/>Background Evaluator]
    Chat --> SafetyLayer[Safety Classifier<br/>Keyword + LLM]

    Chat -->|Extract| MemoryPipeline[Memory Extraction<br/>11 Types · Dedup · Contradictions]

    MemoryRetrieval --> pgvector[(PostgreSQL + pgvector<br/>VECTOR 1536)]
    MemoryPipeline --> pgvector

    Chat --> Gemini[Google Gemini API<br/>3 Model Tiers]
    MemoryPipeline --> OpenAI[OpenAI Embeddings<br/>text-embedding-3-small]
    MemoryRetrieval --> OpenAI

    Decisions --> Gemini
    DeepDive --> Gemini
    Reflections --> Gemini

    FastAPI --> IdentityProfile[Identity Profile<br/>Auto-Synthesized]
    FastAPI --> PromptLab[Prompt Lab<br/>A/B Testing]`,
    demo: "https://mentorai-k5y0.onrender.com/?home=1",
    demoLabel: "Landing Page",
    challenges: [
      "חיפוש סמנטי בזיכרון עם pgvector — embeddings ב-1536 ממדים, cosine distance, fallback לדירוג לפי עדכניות",
      "ניהול מודלים מרובים — ניתוב 3 רמות (strong/fast/summary) עם מעקב עלויות per-call ותקרת הוצאות",
      "זיהוי סתירות — בדיקת similarity בין זיכרונות חדשים לקיימים למניעת כפילויות וסתירות",
      "זיהוי לולאות — השוואת דמיון סמנטי חוצה-סשנים לזיהוי דפוסי חשיבה מעגליים",
      "אבטחת auth ללא localStorage — JWT + refresh tokens מנוהלים בזיכרון בלבד (Zustand), עם interceptor אוטומטי",
      "ביצועי רקע — חילוץ זיכרונות, Quality Guard ובדיקת לולאות רצים כ-background tasks ולא חוסמים תשובה",
      "RTL-first UI — ממשק עברית מלא עם dark mode, מעברים חלקים ותמיכה ב-system preference",
    ],
    features: [
      "צ'אט מנטורינג עם שליפת זיכרונות סמנטית (cosine similarity)",
      "חילוץ זיכרונות אוטומטי — 11 סוגים (ערכים, דפוסים, פחדים, מטרות, החלטות ועוד)",
      "זיהוי לולאות חשיבה מעגליות + הזרקת עדשות קוגניטיביות (Best Friend, Future Self, Values-First...)",
      "ניתוח החלטות מובנה — אפשרויות, נקודות עיוורות, דפוסים רלוונטיים",
      "Deep Dive — 30 שאלות ב-6 מודולים לבניית פרופיל זהות מעמיק",
      "ייבוא שיחות מ-AI אחרים (ChatGPT, Claude, Gemini) עם חילוץ זיכרונות",
      "רפלקציה שבועית + סיכום שבועי נרטיבי אוטומטי",
      "פרופיל זהות מתעדכן — תכונות, חוזקות, טריגרים, גרסאות היסטוריות",
      "Quality Guard — הערכת איכות תשובות ברקע (שימוש בהקשר, חזרות, סתירות)",
      "מערכת בטיחות דו-שכבתית — מסווג מהיר + מסווג LLM (עברית + אנגלית)",
      "Prompt Lab — כלי A/B testing לפרומפטים (admin)",
    ],
  },
  {
    slug: "codekeeper-mcp",
    title: "CodeKeeper MCP",
    description:
      "שרת MCP שמחבר סוכני AI כמו Claude לחשבון ב-CodeKeeper — קריאה וכתיבה של קבצים, פתקים ואוספים",
    subtitle:
      "שרת MCP מרוחק שחושף את CodeKeeper לסוכני AI, עם OAuth, הרשאות וגרסאות",
    fullDescription:
      "שרת ה-MCP של CodeKeeper הוא שירות נפרד שדרכו עוזר AI, כמו Claude, מתחבר לחשבון של משתמש ב-CodeKeeper. במקום להעתיק קוד מהבוט ולהדביק אותו בשיחה, המשתמש מחבר את Claude פעם אחת, ומאותו רגע Claude יכול למצוא, לקרוא, לשמור ולערוך קבצים, פתקים ואוספים — כשכל עריכה נשמרת כגרסה חדשה, וכל משתמש רואה רק את התוכן שלו.",
    tech: [
      "Python",
      "MCP Python SDK",
      "ASGI / uvicorn",
      "Streamable HTTP",
      "OAuth 2.1 + PKCE",
      "MongoDB",
      "Git Mirrors",
      "PostHog",
    ],
    cardTech: [
      "Python",
      "MCP Python SDK",
      "OAuth 2.1",
      "MongoDB",
    ],
    image: "/projects/codekeeper-mcp-card.webp",
    screenshots: [
      {
        src: "/projects/codekeeper-mcp-agent-instructions.jpg",
        alt: "מסך \"הוראות לסוכן\" ב-CodeKeeper: טקסט שנטען אוטומטית בתחילת כל סשן של סוכן AI",
      },
    ],
    mermaidDiagram: `flowchart TB
  subgraph Clients["Clients"]
    CAI["claude.ai - Custom Connector"]
    CC["Claude Code / Claude Desktop"]
  end

  subgraph Auth["Auth"]
    OAUTH["OAuth 2.1 + PKCE"]
    PAT["Personal Access Token"]
  end

  subgraph MCP["CodeKeeper MCP Service - ASGI / uvicorn"]
    HTTP["Streamable HTTP /mcp - body size limit"]
    PRIMER["Primer + Upload Endpoints"]
    DISPATCH["Tool Dispatch - rate limit, scope and admin checks"]
    READPOOL["Read Pool - parallel threads"]
    WRITEQ["Write Queue - FIFO, single worker"]
  end

  subgraph Tools["38 Tools - output byte budget per response"]
    FILES["Files + Versions"]
    NOTES["Sticky Notes + Collections"]
    DOCS["Docs Sections"]
    REPOS["Repo Mirrors - admin, read only"]
  end

  subgraph Data["Shared Data"]
    MONGO[("MongoDB - shared with WebApp + Bot")]
    MIRRORS[("Git Mirrors on Disk")]
  end

  subgraph External["External"]
    GITHUB["GitHub"]
    POSTHOG["PostHog - privacy gate"]
    PUSH["Push Notifications"]
  end

  CAI --> OAUTH --> HTTP
  CC --> PAT --> HTTP
  PAT --> PRIMER
  HTTP --> DISPATCH
  DISPATCH --> READPOOL
  DISPATCH --> WRITEQ
  READPOOL --> Tools
  WRITEQ --> Tools
  FILES --> MONGO
  NOTES --> MONGO
  DOCS --> MIRRORS
  REPOS --> MIRRORS
  GITHUB -.-> MIRRORS
  DISPATCH -.-> POSTHOG
  WRITEQ -.-> PUSH`,
    demo: "https://amirbiron.github.io/CodeBot/mcp-server.html",
    demoLabel: "Docs",
    repo: "https://github.com/amirbiron/CodeBot/blob/main/mcp_server/README.md",
    challenges: [
      "מודל ריצה: קריאות במקביל, וכתיבות בתור FIFO עם worker יחיד",
      "תקציב תשובה בבתים, שמותאם לתקרות של כל לקוח",
      "גודל מאגר החוטים נגזר מזיכרון הקונטיינר, לא ממספר המעבדים",
      "שער פרטיות לטלמטריה, עם רשימת היתר בלבד",
      "גילוי כלים בטעינה מושהית, דרך בלוק instructions שנכנס בתקרה של הלקוח",
    ],
    features: [
      "חיבור סוכן AI לחשבון ב-CodeKeeper: למשל מ-claude.ai ומ-Claude Code",
      "38 כלים לקריאה וכתיבה של קבצים, פתקים ואוספים, וכלי ריפו לאדמין",
      "קריאה ממוקדת: מפת כותרות, סעיף אחד או טווח שורות, במקום קובץ שלם",
      "כל עריכה נשמרת כגרסה חדשה, ושום תוכן לא נדרס",
      "הרשאות לפי בחירה: קריאה בלבד או קריאה וכתיבה, וכל משתמש רואה רק את התוכן שלו",
      "פריימר: הוראות אישיות שהסוכן טוען בתחילת כל סשן",
    ],
    askAi: {
      intro: {
        before: "אני סוכן ה-AI של אמיר. אני מכיר לעומק את",
        highlight: "שרת ה-MCP של CodeKeeper",
        after: "— הארכיטקטורה, ההחלטות והלקחים מייצור.",
      },
      suggestions: [
        "מה השרת הזה עושה?",
        "איך שומרים על הפרטיות של המשתמשים?",
        "אני בונה שרת MCP — מה כדאי לי לדעת?",
      ],
    },
  },
  {
    slug: "amir-bug-patterns",
    title: "Amir Bug Patterns",
    description:
      "ספרייה של באגים אמיתיים מהפרויקטים שלי, שסוכן הקוד קורא לפני שהוא נוגע בקוד דומה.",
    subtitle: "הטעויות של סוכן הקוד שלי, כתובות כך שיקרא אותן לפני שהוא כותב",
    fullDescription:
      "אני בונה את הפרויקטים שלי עם Claude Code, ושמתי לב שאותן טעויות חוזרות גם במערכות שונות לגמרי. אז אספתי אותן לספרייה אחת. כל דפוס מתחיל בבאג אמיתי, ומסביר איך מזהים אותו ואיך כותבים את אותו קוד נכון. ההוראות בפרויקט מפנות את הסוכן לדפוס המתאים לפני שהוא נוגע בנושא, וככה באג ממערכת אחת עוזר לי גם בבאה.",
    tech: [
      "Claude Code",
      "MCP",
      "Markdown",
      "GitHub Actions",
    ],
    cardTech: [
      "Claude Code",
      "MCP",
      "Markdown",
    ],
    image: "/projects/amir-bug-patterns-card.jpg",
    screenshots: [],
    story: "bug-patterns",
    closing: "use-bug-patterns",
    // TABLE מוגדר לפני כולם: הסדר קובע ל-Mermaid איזה חץ סוגר את המעגל. בסדר אחר הטבלה יורדת לתחתית התרשים
    // ולא עומדת בשורה אחת עם שני המסלולים האחרים
    mermaidDiagram: `flowchart TB
  TABLE["טבלת הפניות<br/>לפרויקט קיים"]
  BUG["באג שתוקן"]
  POST["תחקיר"]
  SORT["סיווג"]
  BOTS["כללים<br/>לבוטי סקירה"]
  RULES["כללים מודבקים<br/>לפרויקט חדש"]
  AGENT["הסוכן<br/>לפני הכתיבה"]
  LOG["קריאה שלא תרמה<br/>נרשמת"]

  BUG --> POST --> SORT
  SORT --> BOTS
  SORT --> RULES
  SORT --> TABLE
  TABLE --> AGENT
  RULES --> AGENT
  AGENT -.-> LOG
  LOG -.->|"תיקון הטבלה"| TABLE`,
    repo: "https://github.com/amirbiron/amir-bug-patterns",
    article: "ai-bugs-git-history",
    challenges: [
      "להבדיל בין טעות חד-פעמית לדפוס: בודקים בכמה פרויקטים שונים היא קרתה, וכמה היא חמורה",
      "להחליט מה נכנס לכל פרויקט חדש: גם כלל חמור, אם הוא תלוי בטכנולוגיה אחת, נשאר רק בפרויקטים שמשתמשים בה",
      "לא להעמיס על הסוכן: קריאה שלא תרמה נרשמת, ולפי הרישום מצמצמים את ההפניות",
    ],
    features: [
      "דפוסים ממוינים לפי חומרה, תדירות וטכנולוגיה",
      "טבלת \"כשאתה נוגע ב... קרא את...\", שממנה הסוכן מושך רק את הסעיף שצריך",
      "כללים מוכנים לפרויקט חדש ולבוטים של סקירת קוד",
      "סימון של מקרים שנראים כמו הבאג ואינם",
      "מעקב אחרי הפניות מיותרות, ותיקון הטבלה לפיו",
    ],
  },
  {
    slug: "routine-anchors",
    title: "שגרה בחוסר שגרה",
    description:
      "כלי אינטראקטיבי לבניית עוגני שגרה יומיים לילדים בתקופות של חוסר ודאות",
    subtitle: "אפליקציית ווב לבניית שגרה יומית לילדים — עם דראג-אנד-דרופ, שיחת ערב ומערכת תגמולים",
    fullDescription:
      "אפליקציה אינטראקטיבית שעוזרת להורים וילדים לבנות סדר יום יציב בתקופות לא יציבות. כוללת בניית יום עם גרירת פעילויות, מאגר פעילויות מותאם אישית, שיחת ערב עם רפלקציה על היום, מערכת אסימונים (תגמולים וחיזוקים), מדריך מקצועי להורים מאת מנתחת התנהגות, Push Notifications לתזכורות, ודארק מוד.",
    tech: [
      "TypeScript",
      "React",
      "Tailwind CSS",
      "tRPC",
      "Drizzle ORM",
      "MySQL",
      "Express",
      "dnd-kit",
      "Framer Motion",
      "Web Push",
      "AWS S3",
    ],
    cardTech: [
      "TypeScript",
      "React",
      "tRPC",
      "MySQL",
      "Web Push",
    ],
    image: "/projects/routine-anchors-card.webp",
    imagePosition: "bottom",
    screenshots: [
      {
        src: "/projects/routine_home.jpg",
        alt: "מסך הבית של \"שגרה בחוסר שגרה\": היום שלי, מאגרי פעילויות, שיחת ערב ומדריך להורים",
      },
      {
        src: "/projects/routine_my_day.jpg",
        alt: "מסך \"היום שלי\": בניית סדר יום לילד בגרירת פעילויות סביב הארוחות",
      },
      {
        src: "/projects/routine_activities.jpg",
        alt: "מסך \"המאגרים שלי\": פעילויות לילדים, כמו ציור ויצירה, משחק קופסה וקריאת ספר",
      },
      {
        src: "/projects/routine_evening_chat.jpg",
        alt: "\"שיחת ערב\": הילד בוחר באימוג'י איך עבר עליו היום",
      },
      {
        src: "/projects/routine_parent_guide.jpg",
        alt: "\"מדריך להורים\": למה שגרה חשובה, והארוחות כעוגנים של היום",
      },
    ],
    mermaidDiagram: `graph TB
    subgraph Users["משתמשים"]
        Parent["הורה"]
        Child["ילד"]
        Admin["אדמין"]
    end
    subgraph Client["React Client"]
        Home["דף בית — ניווט ראשי"]
        MyDay["היום שלי — סדר יום עם Drag & Drop"]
        Activities["מאגרים — ניהול פעילויות וקטגוריות"]
        EveningChat["שיחת ערב — רפלקציה על היום"]
        Tokens["אסימונים — חיזוקים ותגמולים"]
        ParentGuide["מדריך להורים — תוכן מקצועי"]
    end
    subgraph API["tRPC API Layer"]
        AuthRouter["Auth Router — JWT + HTTP-only Cookies"]
        DayRouter["Day Router — CRUD פעילויות יומיות"]
        ActivityRouter["Activity Router — מאגר פעילויות"]
        ChatRouter["Chat Router — שיחת ערב"]
        TokenRouter["Token Router — מערכת תגמולים"]
        PushRouter["Push Router — Web Push Notifications"]
    end
    subgraph Server["Express Server"]
        tRPCServer["tRPC Server"]
        PushService["Push Notification Service"]
        S3Service["AWS S3 — העלאת תמונות"]
    end
    subgraph Storage["Database"]
        MySQL[("MySQL — Drizzle ORM")]
    end
    Parent --> Client
    Child --> Client
    Admin --> Client
    Home --> MyDay
    Home --> Activities
    Home --> EveningChat
    Home --> Tokens
    Home --> ParentGuide
    MyDay --> DayRouter
    Activities --> ActivityRouter
    EveningChat --> ChatRouter
    Tokens --> TokenRouter
    Client --> AuthRouter
    Client --> PushRouter
    AuthRouter --> tRPCServer
    DayRouter --> tRPCServer
    ActivityRouter --> tRPCServer
    ChatRouter --> tRPCServer
    TokenRouter --> tRPCServer
    PushRouter --> PushService
    tRPCServer --> MySQL
    PushService --> MySQL
    S3Service --> MySQL`,
    demo: "https://routine-anchors.onrender.com",
    repo: "https://github.com/amirbiron/routine",
    challenges: [
      "דראג-אנד-דרופ מורכב עם dnd-kit — גרירת פעילויות בין קטגוריות ומשבצות זמן",
      "מערכת אימות עם JWT ו-HTTP-only Cookies עם tRPC",
      "Push Notifications עם web-push — רישום, שליחה ותזמון תזכורות",
      "תמיכה מלאה ב-RTL עם ממשק עברית מותאם",
    ],
    features: [
      "בניית סדר יום עם גרירת פעילויות לפי ארוחות (בוקר, צהריים, ערב)",
      "מאגר פעילויות מותאם אישית עם אייקונים וקטגוריות",
      "שיחת ערב — רפלקציה יומית עם בחירת מצב רוח ושאלות מנחות",
      "מערכת אסימונים — חיזוקים ותגמולים לילדים",
      "מדריך מקצועי להורים מאת מנתחת התנהגות",
      "Push Notifications לתזכורות יומיות",
      "דארק מוד",
      "ממשק מותאם למובייל עם ניווט תחתון",
    ],
  },
];
