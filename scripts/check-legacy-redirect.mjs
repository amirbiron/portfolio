// בדיקת ההפניה מהכתובת הישנה של האתר (server/legacy-host-redirect.ts), אחרי `pnpm build`.
// היא מריצה את שרת הייצור (dist/index.js) כמה פעמים, כל פעם עם ערך אחר של VITE_SITE_URL, ושולחת אליו בקשות HTTP
// עם כותרת Host (או X-Forwarded-Host) של מארחים שונים, כמו שהבקשות מגיעות אליו מאחורי Render.
// כך נבדק גם המיקום של ההפניה בשרת: sitemap.xml, robots.txt וקובץ סטטי צריכים להיות מופנים, ולא מוגשים לפניה.
// מקור לכלל: amir-bug-patterns, claude-md-snippets/testing.md, כלל 1 (לבדוק דרך הממשק של הצרכן).
import { spawn } from "node:child_process";
import http from "node:http";

// הכתובת הישנה כתובה כאן במפורש ולא נטענת מהשרת: זו הכתובת שגוגל כבר מכיר, ושינוי מקרי שלה בשרת צריך להיתפס כאן
const LEGACY_HOST = "dev-portfolio-clkk.onrender.com";
// עמוד שגוגל כבר סרק בכתובת הישנה
const PAGE = "/blog/markdown-rtl-hebrew";

const failures = [];

/** בקשה אחת לשרת המקומי, עם כותרות לבחירה (כולל Host), בלי לעקוב אחרי הפניות */
function request(port, { method = "GET", path = "/", headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: "127.0.0.1", port, method, path, headers: { host: "localhost", ...headers } },
      res => {
        res.resume();
        res.on("end", () =>
          resolve({
            status: res.statusCode,
            location: res.headers.location,
            contentType: res.headers["content-type"] ?? "",
          })
        );
      }
    );
    req.on("error", reject);
    req.end(body);
  });
}

/**
 * מריץ את שרת הייצור עם VITE_SITE_URL שנבחר (undefined: בלי המשתנה בכלל), מחכה שיענה, ומחזיר פונקציה שסוגרת אותו.
 * הסביבה של השרת נבנית מאפס ולא מועתקת מהסביבה של הבדיקה: כך המשתנה באמת חסר כשצריך, ומפתחות של טלגרם
 * או של ספק ה-AI שמוגדרים אצל מי שמריץ לא מגיעים לשרת, כך שבקשת ה-POST כאן לא יכולה לשלוח הודעה אמיתית.
 */
async function startServer(port, siteUrl) {
  const env = { PATH: process.env.PATH, NODE_ENV: "production", PORT: String(port) };
  if (siteUrl !== undefined) env.VITE_SITE_URL = siteUrl;
  const server = spawn(process.execPath, ["dist/index.js"], { env, stdio: ["ignore", "ignore", "inherit"] });
  const exited = new Promise(resolve => server.on("exit", resolve));
  let hasExited = false;
  exited.then(() => {
    hasExited = true;
  });

  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    if (hasExited) throw new Error("שרת הייצור נסגר מיד בעלייה (האם רץ `pnpm build` לפני הבדיקה?)");
    try {
      const res = await request(port);
      if (res.status === 200) {
        return async () => {
          server.kill();
          await exited;
        };
      }
    } catch {
      // השרת עוד לא מאזין — מנסים שוב
    }
    await new Promise(r => setTimeout(r, 250));
  }
  server.kill();
  throw new Error(`שרת הייצור לא ענה תוך 20 שניות על פורט ${port}`);
}

/** מריץ שרת אחד עם VITE_SITE_URL, מריץ עליו את הבדיקות, וסוגר אותו גם כשבדיקה נכשלה */
async function withServer(port, siteUrl, run) {
  const stop = await startServer(port, siteUrl);
  try {
    await run(port);
  } finally {
    await stop();
  }
}

const describe = (label, siteUrl) => `${label} (VITE_SITE_URL=${JSON.stringify(siteUrl)})`;

async function expectRedirect(port, siteUrl, { label, wanted, ...req }) {
  const res = await request(port, req);
  if (res.status !== 301 || res.location !== wanted)
    failures.push(
      `${describe(label, siteUrl)}: התקבל ${res.status} עם Location ${JSON.stringify(res.location)} במקום 301 אל ${wanted}`
    );
  return res;
}

async function expectServed(port, siteUrl, { label, ...req }) {
  const res = await request(port, req);
  if (res.status !== 200 || !res.contentType.startsWith("text/html"))
    failures.push(
      `${describe(label, siteUrl)}: התקבל ${res.status} (${res.contentType}, Location ${JSON.stringify(res.location)}) במקום העמוד עצמו`
    );
}

try {
  // הכתובת שה-CI נותן לבנייה ול-scripts/check-seo.mjs
  const siteUrl = "https://example.com";
  await withServer(4318, siteUrl, async port => {
    const query = "?ref=google&utm_source=x";
    await expectRedirect(port, siteUrl, {
      label: "GET לעמוד בכתובת הישנה",
      path: PAGE + query,
      headers: { host: LEGACY_HOST },
      wanted: `https://example.com${PAGE}${query}`,
    });
    await expectRedirect(port, siteUrl, {
      label: "HEAD לעמוד בכתובת הישנה",
      method: "HEAD",
      path: PAGE,
      headers: { host: LEGACY_HOST },
      wanted: `https://example.com${PAGE}`,
    });
    // דף הבית וקבצים ש-express.static מגיש: ההפניה יושבת לפניו
    for (const path of ["/", "/sitemap.xml", "/robots.txt", "/favicon.ico"])
      await expectRedirect(port, siteUrl, {
        label: `GET ${path} בכתובת הישנה`,
        path,
        headers: { host: LEGACY_HOST },
        wanted: `https://example.com${path}`,
      });
    // המארח המקורי יכול להגיע מאחורי Render גם ב-X-Forwarded-Host, שאותו Express מעדיף כש-trust proxy מוגדר
    await expectRedirect(port, siteUrl, {
      label: "כתובת ישנה ב-X-Forwarded-Host",
      path: PAGE,
      headers: { host: "localhost", "x-forwarded-host": LEGACY_HOST },
      wanted: `https://example.com${PAGE}`,
    });
    await expectRedirect(port, siteUrl, {
      label: "כתובת ישנה עם פורט",
      path: PAGE,
      headers: { host: `${LEGACY_HOST}:443` },
      wanted: `https://example.com${PAGE}`,
    });
    await expectRedirect(port, siteUrl, {
      label: "כתובת ישנה באותיות גדולות",
      path: PAGE,
      headers: { host: LEGACY_HOST.toUpperCase() },
      wanted: `https://example.com${PAGE}`,
    });
    // נתיב שנראה כמו כתובת של אתר אחר נשאר נתיב באתר: המארח ביעד הוא תמיד המארח מ-VITE_SITE_URL
    const tricky = await expectRedirect(port, siteUrl, {
      label: "נתיב שמתחיל ב-//",
      path: "//evil.example/x",
      headers: { host: LEGACY_HOST },
      wanted: "https://example.com//evil.example/x",
    });
    if (tricky.location && new URL(tricky.location).host !== "example.com")
      failures.push(`נתיב שמתחיל ב-// הפנה למארח ${new URL(tricky.location).host}`);

    // POST ממשיך לשרת: בלי email ו-message ה-handler עונה בשגיאת JSON ולא שולח כלום, וזה מה שמוכיח שהבקשה הגיעה אליו
    const post = await request(port, {
      method: "POST",
      path: "/api/contact",
      headers: { host: LEGACY_HOST, "content-type": "application/json" },
      body: "{}",
    });
    if (post.status >= 300 && post.status < 400)
      failures.push(`POST לכתובת הישנה הופנה (${post.status} אל ${post.location}) במקום להמשיך לשרת`);
    else if (!post.contentType.startsWith("application/json"))
      failures.push(`POST לכתובת הישנה לא הגיע ל-/api/contact (${post.status}, ${post.contentType})`);

    // מארחים אחרים ממשיכים לשרת: הדומיין החדש, localhost, כתובת preview של Render, ומארחים שרק דומים לישן
    for (const host of [
      "amirbiron.com",
      "localhost",
      "portfolio-pr-12.onrender.com",
      `${LEGACY_HOST}.evil.example`,
      `x${LEGACY_HOST}`,
    ])
      await expectServed(port, siteUrl, { label: `GET ${PAGE} עם Host ${host}`, path: PAGE, headers: { host } });
  });

  // רק ה-origin של VITE_SITE_URL: הנתיב ביעד הוא הנתיב של הבקשה, גם כשבכתובת האתר יש נתיב
  await withServer(4319, "https://example.com/portfolio/", async port => {
    await expectRedirect(port, "https://example.com/portfolio/", {
      label: "VITE_SITE_URL עם נתיב",
      path: PAGE,
      headers: { host: LEGACY_HOST },
      wanted: `https://example.com${PAGE}`,
    });
  });

  // בלי לולאה ובלי הפניה שבורה: משתנה חסר, לא תקין, או כזה שמצביע על הכתובת הישנה עצמה (כמו לפני שמעדכנים אותו)
  const noRedirect = [
    undefined,
    "not a url",
    `https://${LEGACY_HOST}`,
    `https://${LEGACY_HOST.toUpperCase()}/`,
  ];
  for (const [i, value] of noRedirect.entries()) {
    await withServer(4320 + i, value, async port => {
      await expectServed(port, value, { label: "GET לעמוד בכתובת הישנה", path: PAGE, headers: { host: LEGACY_HOST } });
    });
  }
} catch (err) {
  failures.push(err.message);
}

if (failures.length > 0) {
  console.error("בדיקת ההפניה מהכתובת הישנה נכשלה:");
  for (const f of failures) console.error(`  ${f}`);
  process.exit(1);
}
console.log(
  `בדיקת ההפניה מהכתובת הישנה עברה: ${LEGACY_HOST} מופנה ב-301 לאותו נתיב בכתובת האתר, ` +
    "רק ב-GET ו-HEAD, ורק כש-VITE_SITE_URL מצביע על כתובת אחרת."
);
