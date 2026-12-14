import express from "express";
import fs from "fs";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import { PAGE_HTML_FILE, type PageHtmlFile } from "../shared/const";
import { createAiProvider, type ChatTurn } from "./ai";
import { isKnownAgent, loadAgents } from "./agents";
import { legacyHostRedirect } from "./legacy-host-redirect";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// rate limiter משותף — מונע כפילות קוד בין endpoints
function createRateLimiter(maxRequests: number, windowMs: number) {
  const map = new Map<string, number[]>();

  // ניקוי רשומות ישנות כל 10 דקות
  setInterval(() => {
    const now = Date.now();
    map.forEach((timestamps, ip) => {
      const active = timestamps.filter((t: number) => now - t < windowMs);
      if (active.length === 0) map.delete(ip);
      else map.set(ip, active);
    });
  }, 10 * 60_000);

  return {
    // מחזיר true אם הבקשה חסומה
    check(ip: string): boolean {
      const now = Date.now();
      const timestamps = (map.get(ip) ?? []).filter((t) => now - t < windowMs);
      if (timestamps.length >= maxRequests) return true;
      timestamps.push(now);
      map.set(ip, timestamps);
      return false;
    },
  };
}

/**
 * טוען את הקובץ שהבנייה כתבה ב-vite.config.ts (ראו vitePluginSeo) ומחזיר פונקציה שמחזירה לעמוד את ה-HTML שלו,
 * עם head משלו (כותרת, תיאור, og:url, canonical), או undefined לנתיב שאין לו head משלו. עמוד באפליקציה מורכב
 * מ-index.html עם ה-head שלו; עמוד שיש לו מסמך משלו (כרטיס הביקור) מוחזר כמו שהבנייה כתבה אותו.
 * כשהקובץ חסר או פגום מוחזר null, והאתר ממשיך לעבוד כמו לפני שהקובץ הזה נוסף: כל עמוד מקבל את index.html,
 * עם ה-head של דף הבית ועם 200, כי בלי הקובץ השרת לא יודע אילו עמודים קיימים (ראו app.get("*") למטה).
 * לכן זו אזהרה בלוג ולא נפילה של השרת.
 */
function loadPageHtml(file: string): ((pagePath: string) => string | undefined) | null {
  const fallback = "Every page will be served with the home page's title and og tags, and with 200 even if it does not exist.";
  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch (err) {
    console.warn(`Warning: could not load ${file} (${err instanceof Error ? err.message : String(err)}). ${fallback}`);
    return null;
  }
  // בדיקת המבנה המלא: ערך שאינו מחרוזת היה מגיע ל-res.send, שעל אובייקט שולח JSON במקום עמוד
  if (!isPageHtmlFile(parsed)) {
    console.warn(`Warning: ${file} does not have the expected { before, after, heads, documents } shape. ${fallback}`);
    return null;
  }
  const { before, after } = parsed;
  // Map ולא חיפוש באובייקט: נתיב כמו "/constructor" לא ימצא בטעות משהו מ-Object.prototype
  const heads = new Map(Object.entries(parsed.heads));
  const documents = new Map(Object.entries(parsed.documents));
  return (pagePath) => {
    const pageDocument = documents.get(pagePath);
    if (pageDocument !== undefined) return pageDocument;
    const head = heads.get(pagePath);
    return head === undefined ? undefined : before + head + after;
  };
}

function isPageHtmlFile(value: unknown): value is PageHtmlFile {
  if (typeof value !== "object" || value === null) return false;
  const { before, after, heads, documents } = value as Record<string, unknown>;
  return typeof before === "string" && typeof after === "string" && isStringRecord(heads) && isStringRecord(documents);
}

/** אובייקט (לא מערך) שכל הערכים בו מחרוזות */
function isStringRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((item) => typeof item === "string")
  );
}

async function startServer() {
  const app = express();
  // Render.com מריץ מאחורי reverse proxy — נדרש כדי לקבל IP אמיתי מ-X-Forwarded-For
  app.set("trust proxy", 1);
  // הכתובת הישנה ב-onrender.com מפנה לכתובת האתר. לפני express.static ולפני כל נתיב אחר, כדי שגם sitemap.xml,
  // robots.txt והקבצים הסטטיים יופנו. היא קוראת את req.hostname, ש-trust proxy בשורה הקודמת קובע מאיזו כותרת הוא נלקח
  app.use(legacyHostRedirect(process.env.VITE_SITE_URL));
  const server = createServer(app);

  app.use(express.json());

  // Serve static files from dist/public in production
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  app.use(express.static(staticPath));

  const contactLimiter = createRateLimiter(3, 60_000);
  const aiLimiter = createRateLimiter(10, 60_000);

  // כתובות שמותר להן לשלוח את טופס יצירת הקשר מדפדפן שנמצא באתר אחר.
  // האתר החדש יושב ב-GitHub Pages, כך שהבקשה שלו מגיעה מכתובת אחרת, והדפדפן חוסם אותה
  // כל עוד השרת לא מאשר את הכתובת הזו בכותרות CORS. האתר הזה עצמו לא צריך אישור (אותה כתובת).
  const contactAllowedOrigins = new Set(["https://amirbiron.github.io"]);

  // כותרות CORS לנתיב יצירת הקשר. הכתובת המאושרת משתנה לפי הבקשה,
  // ולכן גם Vary: Origin, כדי שמטמון לא יגיש תשובה של כתובת אחת לכתובת אחרת.
  // מקור: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
  const contactCors: express.RequestHandler = (req, res, next) => {
    res.vary("Origin");
    const origin = req.headers.origin;
    const allowedOrigin = typeof origin === "string" && contactAllowedOrigins.has(origin) ? origin : null;
    if (allowedOrigin) res.setHeader("Access-Control-Allow-Origin", allowedOrigin);

    // בקשת הבדיקה המקדימה (OPTIONS) שהדפדפן שולח לפני POST עם JSON: עונים בלי לגעת בהגבלת הקצב
    if (req.method === "OPTIONS") {
      if (allowedOrigin) {
        res.setHeader("Access-Control-Allow-Methods", "POST");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type");
        res.setHeader("Access-Control-Max-Age", "86400");
      }
      res.sendStatus(204);
      return;
    }
    next();
  };

  app.options("/api/contact", contactCors);

  // שליחת הודעת יצירת קשר דרך טלגרם
  app.post("/api/contact", contactCors, async (req, res) => {
    try {
      // הגנה מפני body חסר (בקשה ללא Content-Type: application/json)
      if (!req.body) {
        res.status(400).json({ error: "Request body is required" });
        return;
      }

      // rate limiting לפי IP
      if (contactLimiter.check(req.ip ?? "unknown")) {
        res.status(429).json({ error: "Too many requests. Try again later." });
        return;
      }

      const token = process.env.TELEGRAM_BOT_TOKEN;
      const chatId = process.env.TELEGRAM_CHAT_ID;

      if (!token || !chatId) {
        console.error("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID env vars");
        res.status(500).json({ error: "Server not configured for contact messages" });
        return;
      }

      const { email, message, name, topic } = req.body;
      if (!email || !message) {
        res.status(400).json({ error: "Email and message are required" });
        return;
      }

      // סניטציה של קלט משתמש כדי למנוע שבירת HTML parsing בטלגרם
      const escapeHtml = (s: string) =>
        s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

      // שם ונושא אופציונליים: הטופס של האתר החדש שולח אותם, הטופס של האתר הזה לא.
      // שורה מופיעה רק כשהשדה הוא מחרוזת לא ריקה
      const optionalLine = (label: string, value: unknown) =>
        typeof value === "string" && value.trim() ? `${label} ${escapeHtml(value.trim())}\n` : "";

      const text =
        `🚀 <b>ליד חדש מהפורטפוליו!</b>\n\n` +
        optionalLine("👤 <b>שם:</b>", name) +
        `📧 <b>מאת:</b> ${escapeHtml(email)}\n` +
        optionalLine("🏷️ <b>נושא:</b>", topic) +
        `💬 <b>הודעה:</b> ${escapeHtml(message)}`;

      const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
        }),
      });

      if (!tgRes.ok) {
        const err = await tgRes.text();
        console.error("Telegram API error:", err);
        res.status(502).json({ error: "Failed to send message" });
        return;
      }

      res.json({ ok: true });
    } catch (err) {
      console.error("Telegram send error:", err);
      res.status(502).json({ error: "Failed to send message" });
    }
  });

  // --- AI Agent endpoint — סוכן נפרד לכל פרויקט שיש לו עמוד Ask AI ---

  // טעינת מסמכי הידע והנחיות המערכת פעם אחת בעליית השרת (ראה server/agents.ts)
  const agents = loadAgents(path.resolve(__dirname, "..", "docs"));

  // אתחול ספק ה-AI פעם אחת בעליית השרת — Claude או Gemini לפי משתני הסביבה (ראה server/ai.ts)
  const aiProvider = createAiProvider();
  if (aiProvider) {
    console.log(
      `AI agent: ${aiProvider.name} (model: ${aiProvider.model}), projects: ${Array.from(agents.keys()).join(", ") || "none"}`
    );
  }

  const MAX_MESSAGE_LENGTH = 2000;
  const MAX_HISTORY_LENGTH = 20;

  app.post("/api/ask-ai", async (req, res) => {
    try {
      if (!req.body) {
        res.status(400).json({ error: "Request body is required" });
        return;
      }

      // rate limiting
      if (aiLimiter.check(req.ip ?? "unknown")) {
        res.status(429).json({ error: "Too many requests. Try again later." });
        return;
      }

      if (!aiProvider) {
        res.status(500).json({ error: "AI service not configured" });
        return;
      }

      const { project, message, history } = req.body;
      if (!project || typeof project !== "string") {
        res.status(400).json({ error: "Project is required" });
        return;
      }
      if (!isKnownAgent(project)) {
        res.status(404).json({ error: "Unknown project" });
        return;
      }
      // פרויקט מוכר שהסוכן שלו לא נטען בעלייה — הסיבה כתובה בלוג של העלייה
      const agent = agents.get(project);
      if (!agent) {
        res
          .status(500)
          .json({ error: "AI agent for this project is not configured" });
        return;
      }

      if (!message || typeof message !== "string") {
        res.status(400).json({ error: "Message is required" });
        return;
      }

      // הגבלת אורך הודעה בודדת
      if (message.length > MAX_MESSAGE_LENGTH) {
        res.status(400).json({ error: "Message too long" });
        return;
      }

      // ולידציה והגבלת היסטוריית שיחה
      let validatedHistory: ChatTurn[] = [];
      if (Array.isArray(history)) {
        validatedHistory = history
          .slice(-MAX_HISTORY_LENGTH)
          .filter(
            (msg: unknown): msg is ChatTurn =>
              typeof msg === "object" &&
              msg !== null &&
              typeof (msg as Record<string, unknown>).role === "string" &&
              typeof (msg as Record<string, unknown>).content === "string" &&
              ((msg as Record<string, unknown>).role === "user" || (msg as Record<string, unknown>).role === "assistant") &&
              ((msg as Record<string, unknown>).content as string).length <= MAX_MESSAGE_LENGTH,
          );
      }

      const response = await aiProvider.reply(
        agent.systemPrompt,
        validatedHistory,
        message
      );

      res.json({ response });
    } catch (err) {
      console.error(`AI agent error (${aiProvider?.name}):`, err);
      res.status(502).json({ error: "Failed to get AI response" });
    }
  });

  // עמוד שיש לו HTML משלו (פרויקט, המלצה, פוסט, Ask AI, כרטיס הביקור) מוגש עם ה-head שלו, כדי שקישור ששותף
  // יציג את הכותרת והתיאור של העמוד ולא של דף הבית. דף הבית עצמו מוגש מ-express.static למעלה.
  // התיקייה שלידה, ולא בתוכה: ראו PAGE_HTML_FILE ב-shared/const.ts
  const renderPage = loadPageHtml(path.resolve(staticPath, "..", PAGE_HTML_FILE));

  // כל כתובת שלא נענתה למעלה: עמוד מוכר מקבל את ה-HTML שלו, וכל השאר מקבל את האפליקציה עם 404
  app.get("*", (req, res) => {
    const indexHtml = path.join(staticPath, "index.html");
    // בלי רשימת העמודים (PAGE_HTML_FILE חסר או פגום) השרת לא יודע אילו עמודים קיימים, ולכן כל כתובת מקבלת את
    // האפליקציה עם 200, כמו לפני שנוסף ה-404: 404 על כל העמודים היה מוציא את כולם מגוגל.
    // scripts/check-not-found.mjs מריץ את השרת גם בלי הקובץ ובודק את זה
    if (renderPage === null) {
      res.sendFile(indexHtml);
      return;
    }

    // אותו עמוד עם לוכסן בסוף (/project/x/): הנתב בדפדפן (wouter, דרך regexparam) מציג אותו כעמוד הפרויקט,
    // אבל req.path שומר את הלוכסן, ולכן הוא לא נמצא במפה והיה מקבל את ה-head של דף הבית.
    // הפניה קבועה לכתובת הקנונית נותנת לכל עמוד כתובת אחת, גם לשרת, גם לדפדפן וגם לסורקים.
    // מקור: parse ב-node_modules/regexparam/dist/index.mjs (התבנית נגמרת ב-\/?$), ו-req.path ב-express/lib/request.js
    if (req.path.length > 1 && req.path.endsWith("/")) {
      const canonicalPath = req.path.slice(0, -1);
      if (renderPage(canonicalPath) !== undefined) {
        // הנתיב מגיע מהמפה ולא מהבקשה. מהבקשה נשמרת רק מחרוזת השאילתה, שמתחילה ב-? ולכן לא יכולה להפוך לכתובת של אתר אחר
        const queryStart = req.url.indexOf("?");
        res.redirect(301, canonicalPath + (queryStart === -1 ? "" : req.url.slice(queryStart)));
        return;
      }
    }

    // חיפוש מדויק במפה שנבנתה מהנתונים: הנתיב מהבקשה רק משמש מפתח, ולא נכנס ל-HTML ולא לנתיב קובץ
    const html = renderPage(req.path);
    if (html !== undefined) {
      // אותה מדיניות מטמון ש-sendFile נתן לעמודים האלה עד עכשיו (נמדד על השרת לפני השינוי):
      // הדפדפן בודק מול השרת בכל טעינה, ומקבל 304 כשהעמוד לא השתנה
      res.set("Cache-Control", "public, max-age=0");
      // res.send על מחרוזת קובע Content-Type: text/html; charset=utf-8, מוסיף ETag ועונה 304 כשהבקשה עדכנית.
      // מקור: res.send ב-node_modules/express/lib/response.js (express 4.21.2)
      res.send(html);
      return;
    }

    // כתובת שאינה עמוד מוכר ואינה קובץ (express.static למעלה כבר ענה על כל קובץ שקיים): 404, עם האפליקציה, כדי
    // שהמבקר יראה את עמוד "לא נמצא" שלה. עד עכשיו הכתובת קיבלה 200, וגוגל ראה בה עמוד קיים שהוא עותק של דף הבית
    // (soft 404). מקור: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
    // ("use a meaningful status code, like a 404 for a page that could not be found")
    // acceptRanges: false, כי בקשה עם כותרת Range הייתה הופכת את ה-404 ל-206. ו-304 לא יכול להחליף אותו: send עונה
    // 304 רק כשהסטטוס 2xx. מקור: SendStream.prototype.send ו-isCachable ב-node_modules/send/index.js (send 0.19.0)
    res.status(404).sendFile(indexHtml, { acceptRanges: false });
  });

  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
