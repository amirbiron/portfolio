// בדיקת התשובה של השרת לכתובות שלא קיימות, אחרי `pnpm build`: עמוד לא מוכר וקובץ חסר מקבלים 404, ולא את
// דף הבית עם 200 (soft 404, שגוגל רואה כעמוד קיים שהוא עותק של דף הבית). העמוד לא מוכר מקבל את האפליקציה,
// כדי שהמבקר יראה את עמוד "לא נמצא" שלה. ובנוסף: כשרשימת העמודים (dist/page-html.json) חסרה, השרת לא יודע
// אילו עמודים קיימים, ולכן כל כתובת חייבת להמשיך לקבל 200. אחרת קובץ פגום אחד היה מוציא את כל האתר מגוגל.
// הבדיקה מריצה את שרת הייצור (dist/index.js) ושולחת אליו בקשות HTTP, כמו שגוגל ודפדפן שולחים.
// מקור לכלל: amir-bug-patterns, claude-md-snippets/testing.md, כלל 1 (לבדוק דרך הממשק של הצרכן).
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { build } from "esbuild";

// רשימת העמודים נטענת מאותו מקור שהבנייה בונה ממנו את page-html.json, כדי לוודא שהכתובות הלא קיימות כאן
// באמת לא קיימות, ולבחור עמוד אמיתי שחייב להמשיך לקבל 200
async function loadModule(file) {
  const result = await build({ entryPoints: [file], bundle: true, format: "esm", platform: "node", write: false });
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
}
const { pages } = await loadModule("client/src/lib/page-meta.ts");

// עמוד שלא קיים, באותה צורה של עמוד פרויקט אמיתי, וקובץ שלא קיים באותה תיקייה של תמונות הפרויקטים
const MISSING_PAGE = "/project/this-page-does-not-exist";
const MISSING_FILE = "/projects/this-image-does-not-exist.webp";
// עמוד אמיתי: הראשון ברשימה שאינו דף הבית (דף הבית מוגש מ-express.static, לא מהנתיב שהשתנה)
const KNOWN_PAGE = pages.find(page => page.path !== "/")?.path;

const failures = [];
if (!KNOWN_PAGE) failures.push("ברשימת העמודים אין עמוד חוץ מדף הבית");
for (const missing of [MISSING_PAGE, `${MISSING_PAGE}/ask-ai`])
  if (pages.some(page => page.path === missing))
    failures.push(`${missing} הוא עמוד אמיתי באתר, ולכן הוא לא יכול לשמש כאן ככתובת שלא קיימת`);

/** בקשה אחת לשרת המקומי, עם כותרות לבחירה, בלי לעקוב אחרי הפניות */
function request(port, { method = "GET", path: urlPath = "/", headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: "127.0.0.1", port, method, path: urlPath, headers: { host: "localhost", ...headers } },
      res => {
        const chunks = [];
        res.on("data", chunk => chunks.push(chunk));
        res.on("end", () =>
          resolve({
            status: res.statusCode,
            headers: res.headers,
            contentType: res.headers["content-type"] ?? "",
            body: Buffer.concat(chunks).toString("utf-8"),
          })
        );
      }
    );
    req.on("error", reject);
    req.end();
  });
}

/**
 * מריץ את השרת מקובץ הכניסה שנבחר, מחכה שדף הבית יענה, ומחזיר פונקציה שסוגרת אותו. הסביבה נבנית מאפס, כמו
 * ב-scripts/check-legacy-redirect.mjs, כך שמפתחות של מי שמריץ את הבדיקה לא מגיעים לשרת.
 */
async function startServer(entry, port, stderr) {
  const env = { PATH: process.env.PATH, NODE_ENV: "production", PORT: String(port), VITE_SITE_URL: "https://example.com" };
  const server = spawn(process.execPath, [entry], { env, stdio: ["ignore", "ignore", stderr] });
  const exited = new Promise(resolve => server.on("exit", resolve));
  let hasExited = false;
  exited.then(() => {
    hasExited = true;
  });

  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    if (hasExited) throw new Error(`השרת (${entry}) נסגר מיד בעלייה (האם רץ \`pnpm build\` לפני הבדיקה?)`);
    try {
      if ((await request(port)).status === 200)
        return async () => {
          server.kill();
          await exited;
        };
    } catch {
      // השרת עוד לא מאזין — מנסים שוב
    }
    await new Promise(r => setTimeout(r, 250));
  }
  server.kill();
  throw new Error(`השרת (${entry}) לא ענה תוך 20 שניות על פורט ${port}`);
}

async function withServer(entry, port, stderr, run) {
  const stop = await startServer(entry, port, stderr);
  try {
    await run(port);
  } finally {
    await stop();
  }
}

async function expectStatus(port, wanted, { label, ...req }) {
  const res = await request(port, req);
  if (res.status !== wanted)
    failures.push(
      `${label}: התקבל ${res.status} (${res.contentType}, Location ${JSON.stringify(res.headers.location)}) במקום ${wanted}`
    );
  return res;
}

try {
  await withServer("dist/index.js", 4330, "inherit", async port => {
    // עמוד שלא קיים: 404, ובגוף האפליקציה עצמה, כדי שהמבקר יראה את עמוד "לא נמצא" שלה
    const page = await expectStatus(port, 404, { label: `GET ${MISSING_PAGE}`, path: MISSING_PAGE });
    if (!page.contentType.startsWith("text/html") || !page.body.includes('<div id="root">'))
      failures.push(`GET ${MISSING_PAGE}: הגוף אינו האפליקציה (${page.contentType}), ולכן המבקר לא יראה את עמוד "לא נמצא"`);
    await expectStatus(port, 404, { label: `HEAD ${MISSING_PAGE}`, method: "HEAD", path: MISSING_PAGE });
    // עם לוכסן בסוף: לא מופנה (ההפניה היא רק לעמודים מוכרים), ועם עמוד ה-Ask AI של פרויקט שלא קיים
    await expectStatus(port, 404, { label: `GET ${MISSING_PAGE}/`, path: `${MISSING_PAGE}/` });
    await expectStatus(port, 404, { label: `GET ${MISSING_PAGE}/ask-ai`, path: `${MISSING_PAGE}/ask-ai` });
    // הנתיב /404 שמוגדר ב-App.tsx הוא עמוד "לא נמצא", ולא עמוד באתר
    await expectStatus(port, 404, { label: "GET /404", path: "/404" });
    // קובץ שלא קיים: 404, לא דף הבית
    await expectStatus(port, 404, { label: `GET ${MISSING_FILE}`, path: MISSING_FILE });

    // הסטטוס לא מוחלף: בקשה עם Range הייתה מקבלת 206, ובקשה עם ה-ETag של index.html הייתה מקבלת 304
    await expectStatus(port, 404, {
      label: `GET ${MISSING_PAGE} עם Range`,
      path: MISSING_PAGE,
      headers: { range: "bytes=0-99" },
    });
    const etag = (await request(port, { path: "/" })).headers.etag;
    if (!etag) failures.push("דף הבית הוגש בלי ETag, ולכן אי אפשר לבדוק בקשה מותנית");
    else
      await expectStatus(port, 404, {
        label: `GET ${MISSING_PAGE} עם If-None-Match של index.html`,
        path: MISSING_PAGE,
        headers: { "if-none-match": etag },
      });

    // עמוד אמיתי ממשיך לקבל 200 (את כל העמודים בודק scripts/check-seo.mjs)
    if (KNOWN_PAGE) await expectStatus(port, 200, { label: `GET ${KNOWN_PAGE}`, path: KNOWN_PAGE });
    // וגם עמוד שיש לו מסמך משלו (PageMeta.document, כרטיסי הביקור): השרת מגיש אותו מ-documents ולא מ-heads, והוא
    // חייב להיחשב עמוד מוכר, ולא כתובת שלא קיימת
    for (const page of pages.filter(p => p.document))
      await expectStatus(port, 200, { label: `GET ${page.path}`, path: page.path });
  });

  // בלי רשימת העמודים: עותק של קובץ הכניסה בתיקייה זמנית, עם קישור לתיקיית public הבנויה, ובלי page-html.json לידו.
  // השרת מחפש את הקובץ ליד תיקיית public שלו (PAGE_HTML_FILE ב-server/index.ts), ולכן כאן הוא לא ימצא אותו.
  // מסמכי הסוכנים (docs) לא נמצאים מהתיקייה הזמנית, והשרת מדפיס על כך שגיאות וממשיך, ולכן הפלט שלו לא מוצג
  const dir = fs.mkdtempSync(path.join("dist", "check-not-found-"));
  try {
    fs.copyFileSync("dist/index.js", path.join(dir, "index.js"));
    fs.symlinkSync(path.resolve("dist/public"), path.join(dir, "public"), "dir");
    await withServer(path.join(dir, "index.js"), 4331, "ignore", async port => {
      for (const urlPath of [MISSING_PAGE, KNOWN_PAGE].filter(Boolean))
        await expectStatus(port, 200, { label: `בלי page-html.json: GET ${urlPath}`, path: urlPath });
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
} catch (err) {
  failures.push(err.message);
}

if (failures.length > 0) {
  console.error("בדיקת הכתובות שלא קיימות נכשלה:");
  for (const f of failures) console.error(`  ${f}`);
  process.exit(1);
}
console.log(
  "בדיקת הכתובות שלא קיימות עברה: עמוד לא מוכר וקובץ חסר מקבלים 404 (עמוד לא מוכר עם האפליקציה), " +
    "עמוד אמיתי מקבל 200, ובלי page-html.json כל כתובת מקבלת 200."
);
