/**
 * Terminal Aesthetic Portfolio - Blog Post Page
 * Design: Retro-futurism with 1980s terminal aesthetic
 */

import "../blog-styles.css";
import { useEffect, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { CopyTextButton } from "@/components/CopyTextButton";
import { ArrowLeft } from "lucide-react";
import { Link, useRoute } from "wouter";
import { Streamdown, defaultRehypePlugins, type StreamdownProps } from 'streamdown';
import { harden } from "rehype-harden";
import { blogPosts, blogSlugs } from "@/lib/blog";
import { absolutizeMarkdownUrls } from "@/lib/absolute-markdown-urls";
import { mermaidConfig } from "@/lib/mermaid-config";
import { rehypeDirAuto } from "@/lib/rehype-dir-auto";
import { rehypeRtlCodeBlocks } from "@/lib/rehype-rtl-code-blocks";
import { useRtlCodeTokens } from "@/lib/rtl-code-tokens";

/**
 * תוספי ה-rehype של המאמר: אותם תוספים ובאותו סדר כמו ברירת המחדל של Streamdown,
 * עם שני שינויים.
 * 1. ל-harden נוסף defaultOrigin. בלעדיו, rehype-harden חוסם כל קישור ותמונה עם נתיב יחסי
 *    (כמו /blog/...png), כי הוא לא מצליח לפרסר אותם ככתובת. שאר ההגדרות הן ברירת המחדל
 *    של Streamdown 1.4.0. מקור: node_modules/rehype-harden/dist/index.js (parseUrl, transformUrl)
 *    ו-README של streamdown, "Customizing Plugins".
 * 2. rehypeDirAuto בסוף: dir="auto" לקוד בתוך שורה ולתאי טבלה (ראו את הקובץ שלו).
 * 3. rehypeRtlCodeBlocks: מסמן בלוק טקסט שרובו עברית, ש-blog-styles.css מציג מימין לשמאל.
 */
const rehypePlugins: StreamdownProps["rehypePlugins"] = [
  [
    harden,
    {
      allowedImagePrefixes: ["*"],
      allowedLinkPrefixes: ["*"],
      defaultOrigin: window.location.origin,
      allowDataImages: true,
    },
  ],
  defaultRehypePlugins.raw,
  defaultRehypePlugins.katex,
  rehypeDirAuto,
  rehypeRtlCodeBlocks,
];

/**
 * תמונה במאמר: לחיצה עליה פותחת אותה בגודל מלא בלשונית חדשה. דיאגרמה רחבה מתכווצת בטלפון
 * לרוחב העמודה, והטקסט שבה כבר לא נקרא, אז צריך דרך לראות אותה בגודל המקורי.
 * הרכיב מחליף את רכיב התמונה של Streamdown, שעוטף את התמונה ב-div עם כפתור הורדה שמופיע רק
 * במעבר עכבר. כפתור בתוך קישור הוא HTML לא תקין, ולחיצה עליו הייתה גם פותחת את הקישור.
 * תמונה לבד בפסקה עדיין יוצאת מה-p: Streamdown מחליט את זה לפי props.node.tagName של הילד,
 * ולא לפי מה שהרכיב מחזיר. מקור: MarkdownParagraph ו-MarkdownImg ב-node_modules/streamdown/dist/index.js
 * (גרסה 1.4.0), ו-components:{...De,...o} שם, שבו רכיב שמועבר כאן גובר על ברירת המחדל.
 */
const markdownComponents: StreamdownProps["components"] = {
  img: ({ node: _node, src, alt, className, ...props }) =>
    src ? (
      <a href={src} target="_blank" rel="noopener" className="my-4 inline-block">
        <img src={src} alt={alt} loading="lazy" className={`max-w-full rounded-lg ${className ?? ""}`} {...props} />
      </a>
    ) : null,
};

export default function BlogPost() {
  const [, params] = useRoute("/blog/:slug");
  // הערות ומחרוזות בעברית בתוך בלוקי קוד מוצגות מימין לשמאל (ראו rtl-code-tokens.ts)
  const contentRef = useRef<HTMLDivElement>(null);
  useRtlCodeTokens(contentRef);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [params?.slug]);

  const slug = params?.slug || "";
  const post = blogPosts[slug as keyof typeof blogPosts];

  // בלוגים אחרים להצעה בתחתית
  const otherBlogs = blogSlugs.filter((s) => s !== slug);

  // הטקסט שמועתק ללוח: כותרת ותאריך כמו שמוצגים בראש הדף, ואחריהם ה-Markdown המקורי, עם כתובות
  // מלאות לתמונות ולקישורים בתוך האתר, כדי שיעבדו גם כשמדביקים את המאמר במקום אחר
  const articleMarkdown = useMemo(
    () =>
      post
        ? absolutizeMarkdownUrls(
            `# ${post.title}\n\n${post.date}\n\n${post.content}`,
            new URL(`/blog/${encodeURIComponent(slug)}`, window.location.origin).href
          )
        : "",
    [post, slug]
  );

  if (!post) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="container text-center">
          <h1 className="text-4xl font-bold text-primary mb-4">404</h1>
          <p className="text-foreground/80 mb-8">Blog post not found</p>
          <Button asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border py-6">
        <div className="container">
          <Button
            asChild
            variant="ghost"
            className="text-primary hover:text-primary/80"
          >
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Portfolio
            </Link>
          </Button>
        </div>
      </header>

      {/* Article Content */}
      <article className="py-12">
        <div className="container max-w-4xl">
          <div className="terminal-window">
            <div className="terminal-header">
              <div className="terminal-dot border-primary" />
              <div className="terminal-dot border-accent" />
              <div className="terminal-dot border-destructive" />
              <span className="text-sm text-muted-foreground ml-2">
                {slug}.md
              </span>
              <div className="ml-auto">
                <CopyTextButton text={articleMarkdown} label="העתק" title="העתק את כל המאמר ללוח" size="compact" />
              </div>
            </div>
            
            <div className="p-8 md:p-12">
              {/* Meta */}
              <div className="mb-8" dir="rtl">
                <div className="text-xs text-accent mb-2 font-mono" dir="ltr" style={{ textAlign: "right" }}>
                  {post.date}
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-primary neon-glow mb-4">
                  {post.title}
                </h1>
              </div>

              {/* Content with Markdown rendering */}
              <div ref={contentRef} className="prose prose-invert max-w-none">
                {/* התוכן עובר ל-Streamdown כמו שהוא. בעבר רצו כאן שתי החלפות שהוסיפו שורות ריקות
                    אחרי ``` ולפני ---, והן נגעו גם בתוך בלוקי קוד. נמדד שבלעדיהן חמשת המאמרים
                    שהיו אז בבלוג מרונדרים זהה. אם מאמר חדש נשבר כאן, מתקנים את ה-Markdown שלו.
                    parseIncompleteMarkdown כבוי: הוא נועד לטקסט שעדיין מוזרם, וסוגר בעצמו הדגשה שנראית לו
                    פתוחה. הוא סופר תווי _ גם בתוך קוד בשורה, ולכן `if _is_ip_blocked(ip)` גרם לו להוסיף _ בסוף
                    הפסקה. מאמר בבלוג מגיע שלם, ואין מה להשלים. מקור: Pt ו-Ct ב-node_modules/streamdown/dist/index.js
                    (גרסה 1.4.0), והאפשרות ב-index.d.ts */}
                <Streamdown rehypePlugins={rehypePlugins} components={markdownComponents} mermaidConfig={mermaidConfig} parseIncompleteMarkdown={false}>{post.content}</Streamdown>
              </div>

              {/* העתקת המאמר גם בסוף, בלי לגלול חזרה למעלה */}
              <div className="mt-10 pt-6 border-t border-border/40 flex justify-end">
                <CopyTextButton text={articleMarkdown} label="העתק את כל המאמר" title="העתק את כל המאמר ללוח" />
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Footer — Back to Portfolio + הצעות לבלוגים אחרים */}
      <footer className="py-12 border-t border-border">
        <div className="container max-w-4xl">
          {/* הצעות לבלוגים אחרים */}
          {otherBlogs.length > 0 && (
            <div className="mb-8">
              <p className="text-sm text-muted-foreground mb-4 text-center font-mono">$ ls ./more-posts</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* הגלילה לראש העמוד נעשית ב-useEffect שבראש הקומפוננטה, כשה-slug מתחלף */}
                {otherBlogs.map((otherSlug) => (
                  <Link
                    key={otherSlug}
                    href={`/blog/${otherSlug}`}
                    className="terminal-window text-right p-4 hover:scale-[1.02] transition-all duration-200 cursor-pointer"
                  >
                    <div className="terminal-header mb-2">
                      <div className="terminal-dot border-primary" />
                      <div className="terminal-dot border-accent" />
                      <div className="terminal-dot border-destructive" />
                      <span className="text-xs text-muted-foreground ml-2">{otherSlug}.md</span>
                    </div>
                    <h3 className="text-sm font-bold text-primary leading-tight" dir="rtl">
                      {blogPosts[otherSlug].title}
                    </h3>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-center">
            <Button
              asChild
              variant="ghost"
              className="text-primary hover:text-primary/80"
            >
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Portfolio
              </Link>
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
