// בדיקת ה-SEO של האתר אחרי `pnpm build`: שמפת האתר (sitemap.xml) ו-robots.txt נוצרו ומוגשים כמו שצריך,
// ושכל עמוד מוגש עם ה-head שלו (כותרת, תיאור, og:url, קישור קנוני) ולא עם זה של דף הבית.
// הבנייה לא נכשלת כשחסר VITE_SITE_URL (היא מזהירה ומדלגת, ראה vitePluginSeo ב-vite.config.ts), ולכן
// הבדיקה הזו היא מה שנכשל ב-CI כשהמפה לא נוצרה, כשחסרים בה עמודים, או כשעמוד מוגש בלי ה-head שלו.
// היא מריצה את שרת הייצור (dist/index.js) ושואלת אותו ב-HTTP, כמו שגוגל, פייסבוק וטלגרם עושים. כך היא
// תופסת גם מצב שבו קובץ לא מוגש, והשרת מחזיר במקומו את דף הבית (הנתיב שמגיש את index.html לכל כתובת).
// מקור לכלל: amir-bug-patterns, claude-md-snippets/testing.md, כלל 1 (לבדוק דרך הממשק של הצרכן).
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
import { imageSize } from "image-size";

// אותה פונקציית נרמול שהבנייה משתמשת בה (loadModule מוגדרת למטה), כדי שהכתובות הצפויות יהיו זהות לאלה שהבנייה כותבת
const { normalizeSiteUrl } = await loadModule("shared/site-url.ts");

const siteUrl = normalizeSiteUrl(process.env.VITE_SITE_URL);
if (!siteUrl) {
  // שגיאת תצורה של הבדיקה עצמה: נכשלים, לא מדלגים
  console.error(
    `VITE_SITE_URL חסר או אינו כתובת http(s) מלאה (${JSON.stringify(process.env.VITE_SITE_URL)}). ` +
      "הבדיקה צריכה את אותה כתובת שהבנייה קיבלה."
  );
  process.exit(1);
}

// הנתונים נטענים מקבצי ה-TypeScript עצמם (esbuild מתרגם אותם), אותו מקור שהאתר והמפה נבנים ממנו
async function loadModule(file) {
  const result = await build({
    entryPoints: [file],
    bundle: true,
    format: "esm",
    platform: "node",
    write: false,
  });
  return import(
    `data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`
  );
}
const { projects } = await loadModule("client/src/lib/projects.ts");
const { testimonials } = await loadModule("client/src/lib/testimonials.ts");
const { blogPosts, blogSlugs } = await loadModule("client/src/lib/blog.ts");
const { card, partnersCard } = await loadModule("client/src/lib/card.ts");
const { getPageMeta } = await loadModule("client/src/lib/page-meta.ts");
const { SEO_CHECK_RULE_COMMENT } = await loadModule(
  "client/src/lib/bug-patterns.ts"
);

// כרטיסי הביקור. הכתובת של כל אחד כתובה כאן כמחרוזת קבועה ולא נלקחת מ-card.ts: היא מודפסת בקודי QR או נשלחת
// בקישורים, ולכן היא חוזה מול מי שכבר מחזיק אותה. שינוי שלה ב-card.ts צריך להכשיל את הבדיקה, ולא לעבור איתה בשקט.
// כל כתובת צמודה לכרטיס שלה, כך שגם החלפה בין הכתובות של שני כרטיסים נתפסת. כל הבדיקות של הכרטיסים רצות על
// הרשימה הזו, וכרטיס שנוסף ל-card.ts ולא לכאן נכשל כ"כתובת לא צפויה במפה"
const CARDS = [
  { path: "/card", data: card },
  { path: "/card-partners", data: partnersCard },
];

// הנתיבים נבנים כאן מהנתונים עצמם, לפי הנתיבים שמוגדרים ב-client/src/App.tsx, ולא מ-page-meta.ts:
// כך הבדיקה תופסת גם עמוד ש-page-meta.ts שכח. עמודי ה-Ask AI לא במפה בכוונה, אבל יש להם head משלהם
const sitemapPaths = [
  "/",
  ...projects.map(p => `/project/${encodeURIComponent(p.slug)}`),
  ...testimonials.map(t => `/testimonial/${encodeURIComponent(t.slug)}`),
  ...blogSlugs.map(slug => `/blog/${encodeURIComponent(slug)}`),
  ...CARDS.map(c => c.path),
];
const askAiPaths = projects
  .filter(p => p.askAi)
  .map(p => `/project/${encodeURIComponent(p.slug)}/ask-ai`);
const expected = new Set(sitemapPaths.map(p => siteUrl + p));

const PORT = "4317";
const base = `http://localhost:${PORT}`;
const server = spawn(process.execPath, ["dist/index.js"], {
  env: { ...process.env, NODE_ENV: "production", PORT },
  stdio: ["ignore", "ignore", "inherit"],
});
let serverExited = false;
server.on("exit", () => {
  serverExited = true;
});

async function waitForServer() {
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    if (serverExited)
      throw new Error(
        "שרת הייצור נסגר מיד בעלייה (האם רץ `pnpm build` לפני הבדיקה?)"
      );
    try {
      const res = await fetch(`${base}/`);
      if (res.ok) return;
    } catch {
      // השרת עוד לא מאזין — מנסים שוב
    }
    await new Promise(r => setTimeout(r, 250));
  }
  throw new Error(`שרת הייצור לא ענה תוך 20 שניות על ${base}`);
}

const decodeXml = text =>
  text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");

// אותן ישויות ש-escapeHtml ב-vite.config.ts כותב, ו-&amp; אחרון כדי לא לפענח פעמיים
const decodeHtml = text =>
  text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

/**
 * התגיות שב-head של עמוד: כותרות, ותגיות meta ו-link עם המאפיינים שלהן, מפוענחים.
 * סקריפטים מוסרים קודם, כדי שמחרוזת כמו "<meta" בתוך קוד לא תיספר כתגית.
 */
function parseHead(html) {
  const head = (html.match(/<head>([\s\S]*?)<\/head>/i)?.[1] ?? "").replace(
    /<script\b[^>]*>[\s\S]*?<\/script>/gi,
    ""
  );
  const attrs = tag =>
    Object.fromEntries(
      [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m => [
        m[1],
        decodeHtml(m[2]),
      ])
    );
  return {
    titles: [...head.matchAll(/<title>([^<]*)<\/title>/gi)].map(m =>
      decodeHtml(m[1])
    ),
    metas: [...head.matchAll(/<meta\b[^>]*>/gi)].map(m => attrs(m[0])),
    links: [...head.matchAll(/<link\b[^>]*>/gi)].map(m => attrs(m[0])),
  };
}

/** בודק שעמוד מוגש עם ה-head שלו. מחזיר את הכותרת, לבדיקה שכל הכותרות שונות */
async function checkPageHead(pagePath) {
  const url = siteUrl + pagePath;
  // בלי לעקוב אחרי הפניות: עמוד צריך לענות 200 בעצמו. הפניה נרשמת ככשל עם הסטטוס שלה, ולולאת הפניות
  // (למשל תיקייה בשם של עמוד ב-client/public, ראו card.ts) לא מפילה את כל הבדיקה ב-"fetch failed"
  const res = await fetch(base + pagePath, { redirect: "manual" });
  const html = await res.text();
  if (res.status !== 200)
    failures.push(`${pagePath} החזיר סטטוס ${res.status}`);
  const { titles, metas, links } = parseHead(html);
  const meta = getPageMeta(pagePath);

  // כל תגית בדיוק פעם אחת: תגית כפולה (שארית של דף הבית לצד של העמוד) היא בדיוק הבאג שהבדיקה מחפשת.
  // כשהספירה שגויה כבר נרשם כשל, ולכן מוחזר MISSING וההשוואה מדלגת עליו. תגית שמופיעה פעם אחת בלי ערך
  // מחזירה undefined, וזה כן נכשל בהשוואה
  const one = (label, values) => {
    if (values.length !== 1) {
      failures.push(
        `${pagePath}: ${label} מופיע ${values.length} פעמים במקום פעם אחת`
      );
      return MISSING;
    }
    return values[0];
  };
  const property = name =>
    one(
      name,
      metas.filter(m => m.property === name).map(m => m.content)
    );
  const named = name =>
    one(
      name,
      metas.filter(m => m.name === name).map(m => m.content)
    );
  const expectEqual = (label, actual, wanted) => {
    if (actual !== MISSING && actual !== wanted) {
      failures.push(
        `${pagePath}: ${label} הוא ${JSON.stringify(actual)} ולא ${JSON.stringify(wanted)}`
      );
    }
  };

  const title = one("<title>", titles);
  expectEqual("<title>", title, meta.title);
  expectEqual("og:title", property("og:title"), meta.title);
  expectEqual("twitter:title", named("twitter:title"), meta.title);
  expectEqual("meta description", named("description"), meta.description);
  expectEqual("og:description", property("og:description"), meta.description);
  expectEqual(
    "twitter:description",
    named("twitter:description"),
    meta.description
  );
  // הערכים הבאים לא נלקחים מ-page-meta.ts אלא נגזרים כאן מהנתיב, כך שגם טעות שם נתפסת
  expectEqual("og:url", property("og:url"), url);
  expectEqual(
    "canonical",
    one(
      "link rel=canonical",
      links.filter(l => l.rel === "canonical").map(l => l.href)
    ),
    url
  );
  expectEqual(
    "og:type",
    property("og:type"),
    pagePath.startsWith("/blog/") ? "article" : "website"
  );
  // תמונת השיתוף: בעמוד פרויקט ובעמוד ה-Ask AI שלו, תמונת הכרטיס של הפרויקט; בכרטיס ביקור, התמונה שב-card.ts;
  // בכל השאר og-preview.png
  const pageImage =
    CARDS.find(c => c.path === pagePath)?.data.image ??
    projectOfPath(pagePath)?.image;
  const wantedImage = !pageImage
    ? `${siteUrl}/og-preview.png`
    : /^https?:\/\//i.test(pageImage)
      ? pageImage
      : siteUrl + pageImage;
  const ogImage = property("og:image");
  expectEqual("og:image", ogImage, wantedImage);
  expectEqual("twitter:image", named("twitter:image"), wantedImage);
  // התמונה חייבת להיות מוגשת, ו-og:image:type חייב להתאים ל-Content-Type שהיא מוגשת איתו.
  // המידות: אותו כלל כמו בבנייה (measureShareImages ו-shareImage ב-vite.config.ts). תמונה מקומית נמדדת,
  // והמידות שב-head חייבות להתאים לבייטים שהגיעו ב-HTTP. תמונה עם תג סיבוב (EXIF orientation שאינו 1)
  // ותמונה בכתובת חיצונית לא נמדדות בבנייה, ולכן אצלן אסור שיהיו og:image:width/height.
  const imageType = property("og:image:type");
  if (ogImage !== MISSING && ogImage !== undefined) {
    // תמונה מקומית נשלפת משרת הבדיקה, עם הנתיב והשאילתה שלה; תמונה חיצונית נשלפת מהכתובת המלאה שלה
    const isLocal = ogImage.startsWith(`${siteUrl}/`);
    const served = await fetchImage(
      isLocal ? base + ogImage.slice(siteUrl.length) : ogImage
    );
    if (served.status !== 200)
      failures.push(
        `${pagePath}: התמונה ${ogImage} החזירה סטטוס ${served.status}`
      );
    expectEqual("og:image:type", imageType, served.contentType);
    const rotated =
      served.size?.orientation !== undefined && served.size.orientation !== 1;
    if (!isLocal || rotated) {
      const sizeTags = metas.filter(
        m => m.property === "og:image:width" || m.property === "og:image:height"
      );
      if (sizeTags.length > 0)
        failures.push(
          `${pagePath}: יש og:image:width/height ל-${ogImage}, שהבנייה לא מודדת (${isLocal ? "תג סיבוב" : "כתובת חיצונית"})`
        );
    } else if (served.size) {
      expectEqual(
        "og:image:width",
        property("og:image:width"),
        String(served.size.width)
      );
      expectEqual(
        "og:image:height",
        property("og:image:height"),
        String(served.size.height)
      );
    } else {
      failures.push(`${pagePath}: לא הצלחתי למדוד את ${ogImage}`);
    }
  }

  if (pagePath.startsWith("/blog/") && typeof title === "string") {
    const post = blogPosts[decodeURIComponent(pagePath.slice("/blog/".length))];
    if (!title.includes(post.title))
      failures.push(
        `${pagePath}: הכותרת ${JSON.stringify(title)} לא כוללת את כותרת הפוסט`
      );
  }

  // אותו עמוד עם לוכסן בסוף מופנה בהפניה קבועה לכתובת הקנונית, עם מחרוזת השאילתה
  if (pagePath !== "/") {
    const redirect = await fetch(`${base}${pagePath}/?ref=check`, {
      redirect: "manual",
    });
    const location = redirect.headers.get("location");
    if (redirect.status !== 301 || location !== `${pagePath}?ref=check`)
      failures.push(
        `${pagePath}/ החזיר ${redirect.status} עם Location ${JSON.stringify(location)} במקום 301 אל ${pagePath}?ref=check`
      );
  }
  return typeof title === "string" ? title : undefined;
}

/**
 * כרטיס ביקור מוגש כמסמך משלו ולא כאפליקציה: ה-HTML שמגיע בכתובת שלו הוא הקובץ שלו ב-client/, עם ה-head
 * במקום הסמן. ה-head עצמו נבדק ב-checkPageHead, כמו בכל עמוד, אבל הוא לבד לא מספיק: אם השרת היה מגיש בכתובת
 * הזו את האפליקציה עם ה-head של הכרטיס, ה-head היה עובר, והמבקר היה רואה עמוד "לא נמצא".
 * ובנוסף, תגית האנליטיקס בכרטיס היא העתק של זו שב-index.html (שני מסמכים נפרדים), ולכן היא חייבת להיות זהה לה,
 * והתמונה שבכרטיס חייבת להיות אותו קובץ כמו תמונת השיתוף (image ב-card.ts), כדי שהחלפה של הקובץ תחליף את שתיהן.
 */
async function checkCardDocument({ path: cardPath, data }) {
  if (data.path !== cardPath)
    failures.push(
      `הכתובת של הכרטיס client/${data.document} ב-card.ts היא ${JSON.stringify(data.path)} ולא ${cardPath}, הכתובת הקבועה שלו, שכבר מודפסת בקודי QR או נשלחת בקישורים`
    );

  const template = readFileSync(`client/${data.document}`, "utf-8");
  const [before, after, ...extra] = template.split("<!-- page-meta -->");
  const html = await (
    await fetch(base + cardPath, { redirect: "manual" })
  ).text();
  if (extra.length > 0 || after === undefined)
    failures.push(
      `ב-client/${data.document} הסמן <!-- page-meta --> לא מופיע בדיוק פעם אחת`
    );
  else if (!html.startsWith(before) || !html.endsWith(after))
    failures.push(
      `${cardPath} לא מוגש כמו client/${data.document} (עם ה-head במקום הסמן): כנראה השרת הגיש במקומו את האפליקציה`
    );

  const imageSources = [...html.matchAll(/<img\b[^>]*\bsrc="([^"]*)"/gi)].map(
    m => m[1]
  );
  if (!imageSources.includes(data.image))
    failures.push(
      `ב-${cardPath} אין <img> עם src="${data.image}", תמונת השיתוף שב-card.ts (נמצאו: ${JSON.stringify(imageSources.map(s => s.slice(0, 40)))})`
    );

  // המאפיינים של כל תגית script של Umami בעמוד, ממוינים, כך ששבירת שורות וסדר המאפיינים לא משנים את ההשוואה
  const umamiTags = async pagePath => {
    const page = await (await fetch(base + pagePath)).text();
    return [...page.matchAll(/<script\b([^>]*)>/gi)]
      .map(m =>
        [...m[1].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)]
          .map(a => `${a[1]}=${JSON.stringify(a[2] ?? "")}`)
          .sort()
          .join(" ")
      )
      .filter(attrs =>
        attrs.includes('src="https://cloud.umami.is/script.js"')
      );
  };
  const [homeTags, cardTags] = await Promise.all([
    umamiTags("/"),
    umamiTags(cardPath),
  ]);
  if (homeTags.length !== 1 || cardTags.length !== 1)
    failures.push(
      `תגית האנליטיקס של Umami מופיעה ${homeTags.length} פעמים ב-/ ו-${cardTags.length} פעמים ב-${cardPath}, במקום פעם אחת בכל אחד`
    );
  else if (cardTags[0] !== homeTags[0])
    failures.push(
      `תגית האנליטיקס ב-${cardPath} שונה מזו של דף הבית: ${cardTags[0]} במקום ${homeTags[0]}`
    );
}

/**
 * עמוד הפרויקט amir-bug-patterns מצטט את השורה "מקור לכלל" שבראש הקובץ הזה, כהוכחה שהכלל עובד כאן. הציטוט הוא
 * עותק (SEO_CHECK_RULE_COMMENT ב-bug-patterns.ts), ולכן הוא חייב להישאר זהה לשורה: מי שמשנה אחת מהן ולא את
 * השנייה משאיר בעמוד ציטוט של שורה שלא קיימת.
 */
function checkQuotedComment() {
  // \r?\n: ב-Windows גיט יכול לשמור את הקובץ עם CRLF, ובלי זה ה-\r שבסוף כל שורה מכשיל ציטוט שזהה למקור
  const source = readFileSync("scripts/check-seo.mjs", "utf-8").split(/\r?\n/);
  if (!source.includes(`// ${SEO_CHECK_RULE_COMMENT}`))
    failures.push(
      `השורה שעמוד amir-bug-patterns מצטט לא נמצאת ב-scripts/check-seo.mjs: ${JSON.stringify(SEO_CHECK_RULE_COMMENT)}`
    );
}

// הפרויקט שהעמוד שייך לו (עמוד הפרויקט או עמוד ה-Ask AI שלו), לפי הנתיבים שמוגדרים ב-App.tsx
function projectOfPath(pagePath) {
  const slug = pagePath.match(/^\/project\/([^/]+)(?:\/ask-ai)?$/)?.[1];
  return slug === undefined
    ? undefined
    : projects.find(p => p.slug === decodeURIComponent(slug));
}

// כל תמונה נשלפת פעם אחת: כמה עמודים חולקים אותה תמונה
const imageResponses = new Map();
// המפתח הוא הכתובת המלאה שנשלפת בפועל, כך ששאילתה או מארח שונים הם תמונות שונות
function fetchImage(imageUrl) {
  if (!imageResponses.has(imageUrl)) {
    imageResponses.set(
      imageUrl,
      fetch(imageUrl).then(async r => {
        const bytes = new Uint8Array(await r.arrayBuffer());
        let size = null;
        try {
          // imageSize זורק על קובץ שאינו תמונה מוכרת (למשל index.html שהוגש במקום תמונה חסרה)
          size = imageSize(bytes);
        } catch {
          // נשאר null: הקורא רושם כשל עם שם התמונה
        }
        return {
          status: r.status,
          contentType: r.headers.get("content-type"),
          size,
        };
      })
    );
  }
  return imageResponses.get(imageUrl);
}

const SITEMAP_NAMESPACES = {
  xmlns: "http://www.sitemaps.org/schemas/sitemap/0.9",
  "xmlns:image": "http://www.google.com/schemas/sitemap-image/1.1",
};

/**
 * צילומי המסך במפה: כל צילום מ-projects.ts רשום בתוך ה-<url> של עמוד הפרויקט שלו, באותו סדר ובכתובת מלאה,
 * ושום עמוד אחר לא מקבל תמונות. הרשימה הצפויה נבנית כאן מ-projects.ts ולא מ-page-meta.ts, כמו הנתיבים
 * (sitemapPaths), כך שגם טעות שם נתפסת. וכל צילום מוגש משרת הייצור עם 200 וכתמונה: שם קובץ שהשתנה בתיקייה
 * ולא בנתונים (או להפך) נופל כאן, כי השרת מחזיר במקומו את index.html עם 404.
 */
async function checkSitemapImages(sitemapBody) {
  const expectedImages = new Map(
    projects.map(p => [
      `${siteUrl}/project/${encodeURIComponent(p.slug)}`,
      p.screenshots.map(shot => siteUrl + shot.src),
    ])
  );
  let imageCount = 0;
  for (const [, block] of sitemapBody.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = decodeXml(block.match(/<loc>([^<]*)<\/loc>/)?.[1] ?? "");
    const images = [
      ...block.matchAll(/<image:loc>([^<]*)<\/image:loc>/g),
    ].map(m => decodeXml(m[1]));
    const wrappers = (block.match(/<image:image>/g) ?? []).length;
    if (wrappers !== images.length)
      failures.push(
        `במפה, ב-${loc}: ${wrappers} תגיות <image:image> אבל ${images.length} תגיות <image:loc>`
      );
    const wanted = expectedImages.get(loc) ?? [];
    if (JSON.stringify(images) !== JSON.stringify(wanted))
      failures.push(
        `במפה, ב-${loc}: התמונות הן ${JSON.stringify(images)} ולא ${JSON.stringify(wanted)}`
      );
    imageCount += images.length;
  }
  const totalScreenshots = projects.reduce(
    (sum, p) => sum + p.screenshots.length,
    0
  );
  if (imageCount !== totalScreenshots)
    failures.push(
      `במפה ${imageCount} תמונות, וב-projects.ts ${totalScreenshots} צילומי מסך`
    );

  for (const p of projects)
    for (const shot of p.screenshots) {
      const served = await fetchImage(base + shot.src);
      if (served.status !== 200)
        failures.push(
          `צילום המסך ${shot.src} (${p.slug}) החזיר סטטוס ${served.status}`
        );
      if (!served.contentType?.startsWith("image/"))
        failures.push(
          `צילום המסך ${shot.src} (${p.slug}) מוגש כ-"${served.contentType}" ולא כתמונה`
        );
      else if (!served.size)
        failures.push(
          `צילום המסך ${shot.src} (${p.slug}) מוגש כתמונה, אבל הבייטים אינם תמונה מוכרת`
        );
    }
  sitemapImageCount = imageCount;
}

const MISSING = Symbol("missing");

const failures = [];
let urlCount = 0;
let sitemapImageCount = 0;
let pageCount = 0;
try {
  await waitForServer();

  const sitemap = await fetch(`${base}/sitemap.xml`);
  const sitemapBody = await sitemap.text();
  const sitemapType = sitemap.headers.get("content-type") ?? "";
  if (sitemap.status !== 200)
    failures.push(`/sitemap.xml החזיר סטטוס ${sitemap.status}`);
  if (!sitemapType.includes("xml")) {
    failures.push(
      `/sitemap.xml מוגש כ-"${sitemapType}" ולא כ-XML: כנראה המפה לא נוצרה, והשרת החזיר את דף הבית`
    );
  } else {
    if (!sitemapBody.startsWith('<?xml version="1.0" encoding="UTF-8"?>'))
      failures.push("למפה חסרה הצהרת ה-XML בתחילתה");
    // תגית <urlset> אחת, עם שני ה-namespaces בדיוק: של sitemaps.org לעמודים, ושל גוגל לתמונות (<image:image>).
    // בלי השני, התגיות image:* במפה לא מוגדרות. מקור: https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps
    const urlsetTags = [...sitemapBody.matchAll(/<urlset\b([^>]*)>/g)];
    if (urlsetTags.length !== 1) {
      failures.push(`במפה ${urlsetTags.length} תגיות <urlset> במקום אחת`);
    } else {
      const namespaces = Object.fromEntries(
        [...urlsetTags[0][1].matchAll(/([\w:-]+)="([^"]*)"/g)].map(m => [
          m[1],
          m[2],
        ])
      );
      for (const [attr, uri] of Object.entries(SITEMAP_NAMESPACES))
        if (namespaces[attr] !== uri)
          failures.push(
            `ב-<urlset> של המפה ${attr} הוא ${JSON.stringify(namespaces[attr])} ולא "${uri}"`
          );
    }
    const locs = [...sitemapBody.matchAll(/<loc>([^<]*)<\/loc>/g)].map(m =>
      decodeXml(m[1])
    );
    urlCount = (sitemapBody.match(/<url>/g) ?? []).length;
    if (urlCount !== locs.length)
      failures.push(
        `במפה ${urlCount} רשומות <url> אבל ${locs.length} רשומות <loc>`
      );
    const found = new Set(locs);
    for (const url of expected)
      if (!found.has(url)) failures.push(`חסר במפה: ${url}`);
    for (const url of found)
      if (!expected.has(url)) failures.push(`כתובת לא צפויה במפה: ${url}`);
    if (found.size !== locs.length) failures.push("יש במפה כתובות כפולות");

    await checkSitemapImages(sitemapBody);
  }

  const robots = await fetch(`${base}/robots.txt`);
  const robotsBody = await robots.text();
  const robotsType = robots.headers.get("content-type") ?? "";
  if (robots.status !== 200)
    failures.push(`/robots.txt החזיר סטטוס ${robots.status}`);
  if (!robotsType.startsWith("text/plain")) {
    failures.push(
      `/robots.txt מוגש כ-"${robotsType}" ולא כטקסט: כנראה הקובץ לא נוצר, והשרת החזיר את דף הבית`
    );
  } else {
    const lines = robotsBody.split("\n");
    if (!lines.includes("User-agent: *"))
      failures.push("ב-robots.txt חסרה השורה User-agent: *");
    if (!lines.includes(`Sitemap: ${siteUrl}/sitemap.xml`)) {
      failures.push(`ב-robots.txt חסרה השורה Sitemap: ${siteUrl}/sitemap.xml`);
    }
  }

  // ה-head של כל עמוד, ושהכותרות באמת שונות זו מזו: אם כולן אותה כותרת, אף עמוד לא קיבל head משלו
  const titleOwners = new Map();
  for (const pagePath of [...sitemapPaths, ...askAiPaths]) {
    const title = await checkPageHead(pagePath);
    pageCount++;
    if (title === undefined) continue;
    if (titleOwners.has(title))
      failures.push(
        `לעמודים ${titleOwners.get(title)} ו-${pagePath} אותה כותרת: ${title}`
      );
    else titleOwners.set(title, pagePath);
  }

  for (const cardEntry of CARDS) await checkCardDocument(cardEntry);
  checkQuotedComment();
} catch (err) {
  failures.push(err.message);
} finally {
  server.kill();
}

if (failures.length > 0) {
  console.error("בדיקת ה-SEO נכשלה:");
  for (const f of failures) console.error(`  ${f}`);
  process.exit(1);
}
console.log(
  `בדיקת ה-SEO עברה: sitemap.xml ו-robots.txt תקינים (${urlCount} כתובות, כולן מ-${siteUrl}, ` +
    `ו-${sitemapImageCount} צילומי מסך, כל אחד תחת עמוד הפרויקט שלו ומוגש כתמונה), ` +
    `ו-${pageCount} עמודים מוגשים כל אחד עם ה-head שלו.`
);
