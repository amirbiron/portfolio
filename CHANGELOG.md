## [2026-11-28] בלוק Markdown בעברית מוצג בבלוג מימין לשמאל, ודוגמאות הקוד שבתוכו משמאל לימין

**קבצים שהשתנו:**
- `client/src/lib/rtl-inner-fences.ts` — (נוסף) זיהוי של דוגמאות קוד עם גדרות בתוך בלוק עברי, ועטיפה שלהן משמאל לימין
- `client/src/lib/rtl-code-tokens.ts` — (שונה) קוד בתוך שורה בבלוק עברי מקבל `dir="auto"`, עברית בתוך דוגמת קוד שבבלוק עברי מבודדת כמו בכל בלוק קוד, וה-hook מריץ את שלושת התיקונים לפי הסדר
- `client/src/lib/rehype-rtl-code-blocks.ts` — (שונה) `markdown` ו-`md` נחשבים טקסט ולא שפת תכנות, והבדיקה יוצאת לפונקציה `isPlainLanguage`
- `client/src/lib/hebrew.ts` — (שונה) הספירה (`letterCounts`) נפרדת מההחלטה (`hebrewShareAboveThreshold`). `isHebrewMajority` עונה בדיוק כמו קודם
- `client/src/blog-styles.css` — (שונה) כלל לעטיפה `.rtl-code-ltr`

**פירוט:**
בלוק קוד בשפה `markdown` הוצג עד עכשיו משמאל לימין, גם כשכולו עברית (הרשומה מ-2026-11-08 הוציאה את `markdown` ואת `md` מהכלל, כי לא הייתה בבלוג עטיפה לדוגמאות הקוד שבתוכם). כל שורה בבלוק כזה נקראה הפוך: "באמצע. `--flag` פסקה עם", ובפרומפט של הפוסט `ai-bugs-git-history` סימני ההדגשה יצאו `***תיאור הבעיה*`. עכשיו בלוק Markdown שרובו עברית מוצג מימין לשמאל, כמו בלוק `text`, ושלושה דברים שומרים שמה שבתוכו לא יתהפך:

1. **דוגמת קוד עם גדרות משלה נשארת משמאל לימין.** `wrapInnerFences` ב-`rtl-inner-fences.ts` הוא פורט של אותו מנגנון ב-CodeKeeper (`webapp/static/js/utils/rtl-code.js` בריפו CodeBot), עם אותה לוגיקה: גדר מזוהה לפי CommonMark (לפחות שלושה `` ` `` או `~`, וגדר סוגרת באותו תו ובאורך שווה או ארוך יותר). גדר פנימית היא קוד, אלא אם שם השפה שלה לא מצהיר על קוד (אותה רשימה כמו לבלוק) והתוכן שלה עברי. גדר כזו נשארת מימין לשמאל, וגם בתוכה דוגמת קוד שוב משמאל לימין. הקטע, מהגדר הפותחת ועד הסוגרת כולל שתיהן, עובר ל-`<span class="rtl-code-ltr" dir="ltr">`, וב-CSS: `display: block; direction: ltr; text-align: left; overflow-x: auto`. העטיפה גוזרת מתוך ה-HTML ש-Shiki כבר צבע, ולא צובעת מחדש, והטקסט של הבלוק נשאר זהה תו בתו. אצל Shiki כל שורה היא `span.line` ובין השורות `\n`, ולכן כל שורה עוברת לעטיפה שלמה.
2. **קוד בתוך שורה מקבל `dir="auto"`**, כמו קוד בתוך שורה בטקסט של המאמר (`rehype-dir-auto.ts`). בלי זה, בשורה "פסקה עם `--flag` באמצע" המקפים מקבלים את הכיוון של השורה, ו-`--flag` מוצג `flag--` (נמדד). הקוד נמצא לפי הכלל של CommonMark (רצף `` ` `` שנסגר ברצף הבא באורך זהה), ולא לפי האופן ש-Shiki מחלק את השורה לטוקנים, ונעטף ב-`<span class="rtl-inline-code" dir="auto">`. רק בשורות שמוצגות מימין לשמאל, לא בתוך דוגמת קוד. זו תוספת שאין ב-CodeKeeper.
3. **עברית בתוך דוגמת קוד שבבלוק עברי** מבודדת מימין לשמאל (`isolateHebrewTokens`), כמו בכל בלוק קוד. עד עכשיו כל טוקן בבלוק `rtl-code` דולג, כי הבלוק כולו כבר היה מימין לשמאל. עכשיו מדולג רק טוקן שמחוץ לעטיפה. גם זה שונה מ-CodeKeeper, שמדלג על כל הבלוק: בבלוג הערה עברית בדוגמה כזו כבר הייתה מבודדת כשהבלוק הוצג משמאל לימין, ובלי השינוי היא הייתה מתהפכת.

שלושת התיקונים רצים אחרי הרינדור, בפונקציה `fixCodeDirections` שה-hook `useRtlCodeTokens` מפעיל (ושוב בכל שינוי, דרך ה-`MutationObserver` שכבר קיים), לפי הסדר: קודם העטיפה של דוגמאות הקוד, ואחריה השניים האחרים, שצריכים לדעת מה בתוך העטיפה ומה מחוצה לה. כל אחד מהם בטוח להרצה חוזרת. בעמוד Ask AI, שגם הוא משתמש ב-hook, אין בלוקים עם `rtl-code`, ולכן שני התיקונים הראשונים לא עושים שם כלום.

**מה זה משנה באתר:** בבנייה של main יש בלוק `markdown` אחד, מסמך הבדיקה בסעיף 12 של הפוסט `markdown-rtl-hebrew`. הוא מוצג עכשיו מימין לשמאל, שתי דוגמאות ה-python שבו משמאל לימין עם ההזחה שלהן, ו-`--flag`, `foo()` ו-`מדריך-התקנה.md` מוצגים כמו בטקסט של המאמר. הבלוק בלי שפה ובלוק ה-`text` שבתוכו (שניהם עבריים) נשארים מימין לשמאל, ושורות הגדר שלהם מצוירות עם הגרשיים בקצה הימני, כמו ב-CodeKeeper. אחרי ש-`ai-bugs-git-history` ייכנס, גם הפרומפט שלו יוצג מימין לשמאל (נבדק על מיזוג מקומי של שני הענפים). **מה לא תוקן:** שורת טבלה במקור, כמו `| שפה | C++ |`, מציגה `++C`, ונוסחה כמו `$E = mc^2$` מתפרקת. כך הן מוצגות גם לפני השינוי.

**אימות:** ב-Chromium מול build פרודקשן, אותה מדידה על main (בקרה) ועם השינוי:
- **מסמך הבדיקה:** הבלוק מימין לשמאל בשתי ערכות הצבעים. בכל `pre` בדיוק שתי עטיפות, ובהן בדיוק שתי דוגמאות ה-python (כולל שורות הגדר). השורות שלהן מתחילות בקצה השמאלי של העטיפה, ו-`return 1` מוזח 34px מימין ל-`def`. `--flag` ו-`foo()` בסדר הנכון, השורה העברית נקראת מימין לשמאל, וכל 41 השורות באותו גובה כמו ב-main, כלומר העטיפה לא הוסיפה שורות ריקות. הטקסט של הבלוק זהה ל-main תו בתו.
- **שום דבר אחר לא זז:** ה-HTML של חמשת הפוסטים האחרים זהה ל-main תו בתו, ובפוסט `markdown-rtl-hebrew` כל ההבדלים בתוך הבלוק הזה.
- **דרך ה-hook החי:** הערה עברית שנוספה לשורה בתוך דוגמת קוד נעטפה ב-`dir="rtl"`, והערה שנוספה לשורה עברית מחוץ לעטיפה לא נעטפה. שורה ארוכה בתוך העטיפה נגללת בתוך העטיפה, וההתחלה שלה גלויה.
- **ריצות מוטציה**, כל אחת עם build משלה: בלי הכלל ב-CSS, בלי העטיפה, בלי `dir="auto"` לקוד בשורה, ועם הכלל הישן של `isolateHebrewTokens`. כל אחת נכשלת בדיוק בבדיקות של החלק שלה.
- **הפרומפט של `ai-bugs-git-history`** (מיזוג מקומי): מימין לשמאל, בלי עטיפות, ו-"1. **תיאור הבעיה** — מה היה שבור ולמה" נקרא לפי הסדר.
- בדיקות על הפונקציות עצמן: מסמך הבדיקה, הפרומפט, גדר שלא נסגרה, גדר קוד בתוך גדר טקסט, `~~~`, ודוגמאות 124 ו-145 של CommonMark. אין גלילה אופקית במובייל (iPhone 13).

**ליישום מחדש:**
1. להעתיק כמו שהוא את `client/src/lib/rtl-inner-fences.ts`.
2. ב-`client/src/lib/hebrew.ts`: להוסיף את `letterCounts(text)` (מחזירה `{ hebrew, letters }`, אותה ספירה כמו קודם) ואת `hebrewShareAboveThreshold(hebrew, letters)`, ו-`isHebrewMajority` קוראת לשתיהן. אפשר להעתיק את הקובץ כמו שהוא.
3. ב-`client/src/lib/rehype-rtl-code-blocks.ts`: להוסיף `"markdown"` ו-`"md"` ל-`PLAIN_LANGUAGE_NAMES`, להוסיף `export function isPlainLanguage(name: string | null) { return !name || PLAIN_LANGUAGE_NAMES.has(name); }`, ולהשתמש בה בתנאי של התוסף במקום `lang === null || PLAIN_LANGUAGE_NAMES.has(lang)`.
4. ב-`client/src/lib/rtl-code-tokens.ts`: import של `wrapInnerFences`, `wrapTextRanges` ו-`TextRange` מ-`./rtl-inner-fences`. ב-`isolateHebrewTokens`, התנאי לדילוג הופך ל-`if (token.closest(".rtl-code") && !token.closest(".rtl-code-ltr")) return;`. להוסיף את `inlineCodeRanges`, `isolateInlineCode` ו-`fixCodeDirections` (מהקובץ בריפו הזה), וב-`useRtlCodeTokens` לקרוא ל-`fixCodeDirections(root)` במקום `isolateHebrewTokens(root)`, גם בקריאה הראשונה וגם ב-`MutationObserver`.
5. ב-`client/src/blog-styles.css`, אחרי הכלל של `.prose [data-code-block].rtl-code pre`: `.prose [data-code-block].rtl-code pre .rtl-code-ltr { display: block; direction: ltr; text-align: left; overflow-x: auto; }`.

## [2026-11-20] הכרטיס המכווץ של "תהליך עבודה" מתרחב רק בהחלקה של "החלק לפירוט", ולא בלחיצה

**קבצים שהשתנו:**
- `client/src/components/WorkflowCard.tsx` — (שונה) לחיצה על הכרטיס המכווץ לא עושה כלום, וסמן היד מופיע רק בכרטיס המורחב
- `client/src/components/SlideToExpand.tsx` — (שונה) הוסר הסימון `data-no-card-toggle` מהפס

**פירוט:**
עד עכשיו לחיצה בכל מקום בכרטיס המכווץ הרחיבה אותו. לכן לא הייתה סיבה להחליק את הפס "החלק לפירוט", והוא יצא מיותר. בהחלטת בעל הפרויקט, הפס הוא עכשיו הדרך היחידה להרחיב: גרירה של הידית, או Enter ורווח על הידית מהמקלדת. בכרטיס המורחב שום דבר לא השתנה, ולחיצה בכל מקום בו עדיין מכווצת אותו.
1. **הלחיצה על הכרטיס.** ב-`WorkflowCard.tsx`, הפונקציה `toggle` הוחלפה ב-`collapseOnClick`, וה-`onClick` של ה-`terminal-window` מצביע עליה. הבדיקות לפי הסדר:
   - `if (collapsed) return;`: כשהכרטיס מכווץ הלחיצה לא עושה כלום. זה גם מה שמונע מהלחיצה שבסוף גרירה של הפס להגיע לכרטיס: הפס קיים רק כשהכרטיס מכווץ, וההרחבה עצמה קורית אחרי הלחיצה, כי `onConfirm` נקרא מטיימר ב-`SlideToExpand`.
   - `if (event.target instanceof Element && event.target.closest("button, a")) return;`: כפתורים וקישורים בתוך הכרטיס (Contact Me, העתק) לא מכווצים אותו. עד עכשיו הבורר היה `"button, a, [data-no-card-toggle]"`.
   - `if (window.getSelection()?.toString()) return;`: לחיצה שמסיימת סימון טקסט לא מכווצת, כמו קודם.
   - `collapse();` (במקום `if (collapsed) expand(); else collapse();`).
2. **סמן היד.** `cursor-pointer` רק כשלחיצה באמת מכווצת, כלומר בכרטיס המורחב: `className={cn("terminal-window mx-auto", !collapsed && "cursor-pointer")}`, עם `import { cn } from "@/lib/utils";`. בכרטיס המכווץ הסמן רגיל, והידית שומרת על סמן הגרירה שלה (`cursor-grab`). במכשירי מגע אין סמן, ולכן אין שם שינוי.
3. **`SlideToExpand.tsx`.** הוסר `data-no-card-toggle` מה-`div` של הפס, ואיתו השורה עליו בהערה שבראש הקובץ. הסימון היה קיים רק כדי שהלחיצה שבסוף גרירה לא תגיע לכרטיס, וזה מכוסה עכשיו על ידי `if (collapsed) return`.
4. ההערה שבראש `WorkflowCard.tsx` עודכנה: גרירה של הפס מרחיבה, ובכרטיס המכווץ לחיצה לא מרחיבה, בהחלטת בעל הפרויקט, כי אחרת הפס מיותר.

**אימות:** ב-Chromium מול build פרודקשן:
- **בקרה על הקוד הקודם:** לחיצה על כותרת, על השטח שמתחת לרשימה ועל שורת הכותרת של הכרטיס המכווץ הרחיבה אותו, והסמן בו היה `pointer`.
- **אחרי השינוי:** אותן לחיצות משאירות את הכרטיס מכווץ, גם בהפחתת תנועה. גם לחיצה על הפס עצמו והקשה על הידית בלי גרירה לא מרחיבות. הסמן בכרטיס המכווץ `auto`, ובמורחב `pointer`.
- **הפס:** גרירה חלקית מחזירה את הידית. גרירה מלאה מרחיבה, והכרטיס נשאר מורחב גם 3 שניות אחריה, גם בהפחתת תנועה. כלומר הלחיצה שבסוף הגרירה לא מכווצת אותו שוב. Enter על הידית מרחיב.
- **כמו קודם:**
  - הכיווץ מ-760 ל-292 פיקסלים, והטופס שמתחת עולה ב-468.
  - "העתק" ו-Contact Me לא מכווצים.
  - סימון טקסט לא מכווץ.
  - כיווץ מהתחתית מחזיר את ראש הכרטיס למסך.
  - בנייד יש שני טורים, ואין גלילה לרוחב.
  - בבלוג, כפתורי ההעתקה עובדים.
- אין שגיאות בדף.

## [2026-11-20] כרטיס "תהליך עבודה" שמתכווץ ומתרחב, כותרות לשלבים, כפתור "העתק", וחצים במקום ">"

**קבצים שהשתנו:**
- `client/src/components/WorkflowCard.tsx` — (נוסף) חלון תהליך העבודה: כפתור העתקה בכותרת החלון, כיווץ בלחיצה על הכרטיס, ומצב מכווץ עם רשימה ממוספרת ופס "החלק לפירוט"
- `client/src/components/SlideToExpand.tsx` — (נוסף) הפס "החלק לפירוט", שמרחיב את הכרטיס המכווץ
- `client/src/components/CopyTextButton.tsx` — (נוסף) כפתור ההעתקה ללוח, שהוצא מעמוד הבלוג כדי לשמש גם כאן
- `client/src/lib/workflow.ts` — (שונה) שדה `title` לכל שלב, הפונקציה `workflowAsText()`, וחצים `←` במקום `>` בשלב 3
- `client/src/components/WorkflowSteps.tsx` — (שונה) שורת כותרת לכל שלב, מעל הטקסט
- `client/src/index.css` — (שונה) הברק של הפס (`.slide-to-expand-shine` ו-keyframes `slide-to-expand-shine`)
- `client/src/pages/Home.tsx` — (שונה) החלון של תהליך העבודה מוחלף ב-`<WorkflowCard />`
- `client/src/pages/BlogPost.tsx` — (שונה) משתמש ב-`CopyTextButton` במקום ברכיב המקומי `CopyArticleButton`, עם אותם טקסטים ואותה התנהגות

**פירוט:**
1. **כותרות לשלבים.** לכל שלב יש עכשיו כותרת של מילה או שתיים, שבעל הפרויקט אישר על פי תצוגה מקדימה: אפיון, שאלות, תכנון, הצעת מחיר, מסירה, ליווי.
   - ב-`workflow.ts`, לממשק `WorkflowStep` נוסף `title: string`, והכותרות נוספו לפי הסדר.
   - ב-`WorkflowSteps.tsx`, השורה של כל שלב התפצלה לשתיים. שורת הכותרת: `<p className="font-bold ...">` בצבע של מצב השלב (`text-muted-foreground` ממתין, `text-accent` רץ, `text-primary` הסתיים), ובתוכה התגית `[n/6]` (`dir="ltr"`, `ml-2 font-mono text-sm font-normal`) והכותרת. מתחתיה הטקסט בפסקה נפרדת, `mt-1 leading-relaxed`, באותם צבעים כמו קודם.
2. **חצים במקום `>`.** בשלב 3, שני ה-`>` ששימשו כחץ ("ומה יידרש ממך > יהיו לך בקשות לשינויים > נשנה") הוחלפו ב-`←` (U+2190), כלומר "ממך ← יהיו לך בקשות לשינויים ← נשנה". `>` הוא תו "משתקף" (Bidi_Mirrored) שהדפדפן הופך בשורה עברית, ואילו `←` לא משתקף ותמיד מצביע שמאלה, שזה כיוון הקריאה בעברית (נבדק ב-`unicodedata.mirrored` של פייתון). ה-`>` שלפני ההערה בטקסט שמועתק (`workflowAsText`) הוא סימן ציטוט, ולכן נשאר.
3. **כפתור "העתק"** בכותרת החלון, ליד `workflow.log`, כמו בבלוג. בכרטיס המכווץ הכפתור לא מוצג.
   - **רכיב משותף:** הכפתור של הבלוג (`CopyArticleButton`, שהיה מוגדר בתוך `BlogPost.tsx`) הוצא כמו שהוא לרכיב `CopyTextButton({ text, label, title, compact })`. `label` הוא מה שכתוב על הכפתור במצב הרגיל, ו-`title` הוא הטקסט במעבר עכבר. שאר הקוד זהה: `navigator.clipboard.writeText` מתוך ה-onClick, החיוויים "הועתק" ו"ההעתקה נכשלה" לשתי שניות, ושתי הגרסאות בגודל.
   - **בבלוג:** `<CopyTextButton text={articleMarkdown} label="העתק" title="העתק את כל המאמר ללוח" compact />` בראש המאמר, ו-`<CopyTextButton text={articleMarkdown} label="העתק את כל המאמר" title="העתק את כל המאמר ללוח" />` בסופו. ה-imports של `useState`, `Check` ו-`Copy` הוסרו מ-`BlogPost.tsx`.
   - **בבלוק:** `{!collapsed && <div className="ml-auto"><CopyTextButton text={workflowAsText()} label="העתק" title="העתק את תהליך העבודה ללוח" compact /></div>}`. `workflowAsText()` מ-`workflow.ts` בונה את הטקסט מאותם נתונים שהבלוק מציג: שורה ראשונה "תהליך עבודה", ואחריה כל שלב בפסקה: `n. כותרת`, שורת הטקסט, וההערה בשורה שמתחילה ב-`> `.
4. **כיווץ והרחבה (`WorkflowCard`).** מבוסס על expand-card, spring-dropdown ו-slide-confirm מ-finesse.
   - **כיווץ:** לחיצה בכל מקום בכרטיס (`onClick` על ה-`terminal-window`, עם `cursor-pointer`). אין כפתור כיווץ נפרד, בהחלטת בעל הפרויקט, וגם מהמקלדת אין דרך לכווץ (סעיף 6). המצב ההתחלתי מורחב.
   - **מכווץ, רשימה:** רשימה ממוספרת בשני טורים, 1–3 בטור הימני ו-4–6 בטור השמאלי: `<ol dir="rtl" className="grid grid-flow-col grid-cols-2 grid-rows-3 gap-x-8 gap-y-3">`. `grid-flow-col` עם שלוש שורות ממלא טור אחרי טור, וב-RTL הטור הראשון הוא הימני. כל פריט: `<span className="font-mono text-primary">{i + 1}.</span>{" "}<span className="font-bold text-foreground/90">{title}</span>`, באותה שורת טקסט (לא כפריטי flex נפרדים), כדי שהנקודה תופיע בין המספר לכותרת כמו ברשימה עברית.
   - **מכווץ, כניסה (spring-dropdown):** כל פריט הוא `motion.li` עם `initial={{ opacity: 0, y: -14, scale: 0.92 }}` ו-`animate={{ opacity: 1, y: 0, scale: 1 }}`, ו-`transition={{ default: { duration: 0.5, ease: [0.2, 1.5, 0.3, 1], delay: i * 0.055 }, opacity: { duration: 0.25, delay: i * 0.055 } }}`. ההשהיה לפי סדר המספרים, כך שהטור הימני יורד מלמעלה למטה ואחריו השמאלי.
   - **מכווץ, הרחבה:** מתחת לרשימה, `<div className="mt-8 flex justify-center"><SlideToExpand label="החלק לפירוט" onConfirm={expand} /></div>`. גם לחיצה בכל מקום אחר בכרטיס המכווץ מרחיבה אותו.
   - **רוחב:** במסך רחב הכרטיס המכווץ מצטמצם ועומד במרכז, כדי שלא יישאר שטח מת והטורים יתקרבו, בבקשת בעל הפרויקט.
     - הכרטיס מקבל `mx-auto` ו-`style={{ maxWidth: narrow ? "22.5rem" : "100%", transition: "max-width 500ms cubic-bezier(.2, 1.3, .3, 1)" }}` (בלי `transition` בהפחתת תנועה). 22.5rem הוא בערך רוחב הכרטיס בנייד (358px ברוחב 390), שבעל הפרויקט אישר. בנייד הכרטיס ממילא צר יותר, ולכן לא משתנה.
     - `narrow` הוא state נפרד מ-`collapsed`. **בכיווץ** (`collapse()`) שניהם משתנים יחד: הרשימה הקצרה לא תלויה ברוחב, ולכן הגובה והרוחב קטנים יחד.
     - **בהרחבה** (`expand()`, גם מהלחיצה וגם מהפס) קודם `setNarrow(false)`, ורק אחרי 500ms `setCollapsed(false)`, כלומר קודם הכרטיס חוזר לרוחב המלא, ואחר כך השלבים נכנסים והגובה גדל. אם שניהם היו קורים יחד, הטקסט של השלבים היה נשבר מחדש לאורך כל שינוי הרוחב, והגובה היה רודף אחרי יעד שזז.
     - כשהרוחב ממילא לא משתנה (`card.parentElement.clientWidth` לא גדול מ-`card.offsetWidth`, כמו בנייד), ובהפחתת תנועה, `setCollapsed(false)` קורה מיד. הטיימר נשמר ב-ref ומתנקה ב-unmount.
   - **`SlideToExpand` (מבוסס על slide-confirm):**
     - **הפס:** `relative h-14 w-full max-w-xs touch-none select-none overflow-hidden rounded-full border` (`border-border bg-muted/40`, ואחרי ההצלחה `border-primary bg-primary/15`), עם `data-no-card-toggle`.
     - **הטקסט:** במרכז, `text-xs font-semibold text-muted-foreground`, ובזמן הגרירה בשקיפות 0.3. עם `aria-hidden="true"`, כי אותו שם כבר נמצא על הידית, ואחרת קורא מסך היה מקריא אותו פעמיים.
     - **הידית:** `<button type="button" aria-label={label}>`, ולא `role="slider"`: היא מבצעת פעולה אחת (הרחבה) ואין לה ערך שמשנים, ו-slider מבטיח לקורא המסך ערך (`aria-valuenow`, `aria-valuemin`, `aria-valuemax`) וחצים שמזיזים אותו (תבנית Slider ב-APG). אין לה `onClick`, כך שהקשה בלי גרירה לא מרחיבה. המחלקות: `absolute right-1 top-1 h-12 w-12 rounded-full bg-primary text-primary-foreground`, עם חץ שמאלה (`path d="m14 6-6 6 6 6"`), ואחרי ההצלחה V. גוררים אותה מימין לשמאל. המיקום: `translateX(-x)`, כאשר x = ימין הפס פחות `clientX` פחות 28, מוגבל בין 0 לרוחב הפס פחות 56. אורך הדרך נמדד ב-`pointerdown`.
     - **שחרור:** אחרי יותר מ-85% מהדרך הידית קופצת לסוף, ו-`onConfirm` נקרא אחרי 280ms. פחות מזה, היא חוזרת בקפיצה (`transform .5s cubic-bezier(.2,1.5,.3,1)`).
     - **מקלדת:** Enter או רווח על הידית עושים אותו דבר כמו גרירה מלאה.
     - **הברק:** שכבת `.slide-to-expand-shine` מ-`index.css`: `linear-gradient(90deg, transparent 30%, color-mix(in oklch, var(--primary) 18%, transparent) 50%, transparent 70%)`, `background-size: 200% 100%`, `animation: slide-to-expand-shine 2.2s linear infinite`, עם keyframes **מ-`-200%` ל-`200%`**. ב-slide-confirm המקורי הם הפוכים, ואז הברק זז משמאל לימין, הפוך לכיוון הגרירה (נמדד: מרכז הברק זז 174 פיקסלים ימינה ב-300ms). כאן הוא זז מימין לשמאל.
     - **`onConfirm`:** נשמר ב-ref, כדי שהטיימר לא יתאפס בכל רינדור של ההורה.
   - **מורחב:** `WorkflowSteps` וכפתור Contact Me, כמו קודם. כי `WorkflowSteps` נטען מחדש בכל הרחבה, השלבים רצים שוב מההתחלה.
   - **הגובה:** המיכל של התוכן הוא `motion.div` עם `overflow-hidden`, שהגובה שלו קשור ל-`useMotionValue(0)` (`style={{ height }}`, אחרי המדידה הראשונה).
     - `ResizeObserver` על התוכן מודד את הגובה הטבעי. במדידה הראשונה, וכשיש הפחתת תנועה, הוא קובע את הגובה מיד (`height.set`). בכל שינוי אחר הוא מנפיש: `animate(height, target, { duration: 0.5, ease: [0.2, 1.3, 0.3, 1] })`, העקומה של expand-card, עם קפיצה קטנה מעבר ליעד. אנימציה קודמת נעצרת ב-`stop()`.
     - **למה גובה מפורש ולא auto:** עם auto, המיכל מתכווץ לבד ברגע שהתוכן מתחלף, לפני שהאנימציה מתחילה. נמדד: הכיווץ קפץ בפריים אחד.
     - **התוכן שמתחת:** טופס יצירת הקשר עולה ויורד יחד עם הגובה, כי הכרטיס הוא חלק מזרימת העמוד.
   - **מה לא מכווץ או מרחיב:**
     - לחיצה על כפתור, קישור או הפס "החלק לפירוט": `event.target.closest("button, a, [data-no-card-toggle]")`.
     - לחיצה שמסיימת סימון טקסט: `window.getSelection().toString()` לא ריק.
   - **הכרטיס נשאר במסך:** כשמכווצים אחרי שראש הכרטיס גלל מעל המסך (`getBoundingClientRect().top < 0`), `scrollIntoView({ block: "start" })` מחזיר אותו (`behavior: "smooth"`, או `"auto"` בהפחתת תנועה).
   - **הפחתת תנועה:** הגובה משתנה מיד. אין ברק, והידית בלי אנימציה. תזוזת הכותרות מבוטלת על ידי `MotionConfig reducedMotion="user"` שכבר עוטף את האפליקציה.
5. **`Home.tsx`:** בתוך `FadeInSection delay={0.15}` של הסקשן, החלון כולו (כותרת החלון, `WorkflowSteps`, Contact Me) הוחלף ב-`<WorkflowCard />`. ה-imports עודכנו: `WorkflowCard` במקום `WorkflowSteps`, ומ-`workflow.ts` נשאר רק `workflowTitle`.
6. **מקלדת וקורא מסך.**
   - **אין כיווץ מהמקלדת, בהחלטת בעל הפרויקט:** הכיווץ לא מוסיף מידע, והמצב המורחב (ההתחלתי) מציג הכל, כך שכפתור שקיים רק כדי לכווץ מיותר. לכרטיס אין `tabIndex` ואין טיפול במקלדת.
   - **ההרחבה כן נגישה מהמקלדת:** Enter או רווח על הידית של "החלק לפירוט" (שהיא כפתור, ראו `SlideToExpand`).
   - **הכרטיס לא הופך לכפתור (`role="button"`):** לכפתור יש Children Presentational: True (WAI-ARIA 1.2, סעיף 5.2.9), והדפדפן לא אמור לחשוף לקורא המסך את מה שבתוכו, כך ש"העתק", Contact Me והידית היו נעלמים לו.
   - **"העתק" ו-Contact Me** הם כפתורים נפרדים, ולכרטיס אין טיפול במקלדת, כך ש-Enter ורווח עליהם לא מכווצים אותו. הלחיצה בעכבר עליהם כבר מסוננת ב-`closest("button, a, [data-no-card-toggle]")`.

**אימות:** ב-Chromium מול build פרודקשן:
- **כיווץ:** החלון מתכווץ מ-760 ל-292 פיקסלים בטאבלט (ברוחב 1366), והטופס שמתחת עולה ב-468. בנייד (390) מ-1132 ל-292, והטופס עולה ב-840.
- **רוחב:** בטאבלט הכרטיס המכווץ ברוחב 360 (במקום 704), במרכז (172 פיקסלים מכל צד), עם 32 פיקסלים בין הטורים, כמו בנייד. בנייד הוא נשאר 358.
- **הרחבה בטאבלט (דגימות):** 150ms: 687x292, 350ms: 704x292 (הרוחב חזר, הגובה עוד לא), 650ms: 704x750 עם השלבים, 1000ms: 704x760. בנייד השלבים נכנסים מיד, ובהפחתת תנועה הכל מיידי.
- **האנימציה (דגימה בכל פריים):** בכיווץ, 760 ← 505 (אחרי 111ms) ← 302 ← 278 (הקפיצה) ← 292. בהרחבה, 292 ← 551 ← 750 ← 774 (הקפיצה) ← 760.
- **הרשימה:** 1–3 באותו קו בצד ימין ו-4–6 בצד שמאל, באותן שלוש שורות. בכל פריט הספרה מימין לנקודה, והנקודה מימין לכותרת.
- **הכניסה המדורגת:** 120ms אחרי הלחיצה, השקיפויות 0.73, 0.47, 0.16, 0, 0, 0.
- **כפתור "העתק":** מוצג במורחב, ולא במכווץ.
- **הפס:**
  - לחיצה עליו (לא על הידית) לא מרחיבה.
  - גרירה של חצי מהדרך מחזירה את הידית למקומה, והכרטיס נשאר מכווץ.
  - גרירה מלאה מרחיבה את הכרטיס (150ms אחריה הוא עוד מכווץ, אחר כך מורחב עם שישה שלבים).
  - Enter על הידית מרחיב.
  - מרכז הברק זז מימין לשמאל לאורך כל הפס (318 ← 0).
- **החצים:** בשלב 3 מוצגים שני `←` ואף `>`.
- **כמו קודם:**
  - הלחיצות על "העתק" ועל Contact Me לא מכווצות.
  - גרירה לסימון טקסט לא מכווצת.
  - כיווץ מהתחתית מחזיר את ראש הכרטיס למסך.
  - בבלוג, שני כפתורי ההעתקה עובדים כמו קודם.
- **נייד:** שני טורים, בלי גלילה אופקית.
- **הפחתת תנועה:** אין ברק, והכותרות מופיעות בלי תזוזה.
- **מקלדת וקורא מסך:**
  - הידית היא `BUTTON` עם `type="button"` והשם "החלק לפירוט", בלי `role` ובלי `aria-valuenow`, `aria-valuemin` או `aria-valuemax`.
  - עץ הנגישות של הכרטיס המכווץ: `workflow.log`, רשימה של 6 פריטים, ו-`button "החלק לפירוט"`. בלי slider, והכיתוב שעל הפס לא מופיע פעמיים.
  - רווח על הידית מרחיב. הידית נמחקת והפוקוס נופל ל-`body`, אבל ה-Tab הבא מגיע ל-Contact Me בתוך הכרטיס, בלי קפיצה בגלילה (Chromium זוכר מאיפה להמשיך).
  - הקשה על הידית בלי גרירה לא מרחיבה.
  - Enter ורווח על "העתק" ועל Contact Me לא מכווצים (הטקסט הועתק, והעמוד גלל לטופס).
- אין שגיאות בדף.

## [2026-11-20] בבלוק "תהליך עבודה": כפתור Contact Me בצד שמאל, ו"תכנון" בכתיב הנכון

**קבצים שהשתנו:**
- `client/src/pages/Home.tsx` — (שונה) המיכל של כפתור Contact Me בבלוק תהליך העבודה
- `client/src/lib/workflow.ts` — (שונה) "התיכנון" ← "התכנון" בשלבים 3 ו-4

**פירוט:**
1. **הכפתור:** כפתור Contact Me שמתחת לשלבים היה בצד ימין של החלון. עכשיו הוא בצד שמאל, כמו כפתורי ה-Hero. ב-`Home.tsx`, המיכל שלו עבר מ-`<div dir="rtl" className="mt-8">` ל-`<div dir="ltr" className="mt-8">`, וה-`dir="ltr"` שהיה על הכפתור עצמו הוסר (הכפתור יורש אותו מהמיכל).
2. **הכתיב:** בבקשת בעל הפרויקט, "התיכנון" תוקן ל"התכנון" בכל שלושת המקומות: פעמיים בשלב 3 ("אציג לך את התכנון שלי..." ו-"...עד שאתה מאה אחוז עם התכנון.") ופעם בשלב 4 ("סיימנו את שלב התכנון - ..."). שאר הנוסח לא השתנה.

**ליישום מחדש:** לפי סעיפים 1–2.

## [2026-11-20] אנימציות התזוזה באתר מכבדות את הגדרת "הפחתת תנועה" של המכשיר

**קבצים שהשתנו:**
- `client/src/App.tsx` — (שונה) `MotionConfig` עם `reducedMotion="user"` סביב כל האפליקציה

**פירוט:**
מי שהגדיר במכשיר "הפחתת תנועה" (`prefers-reduced-motion: reduce`) עדיין ראה בכל האתר סקשנים וכרטיסים שגולשים פנימה ומתרוממים (`FadeInSection` מ-`y: 40`, ה-Hero מ-`scale: 0.95` ועוד), כי ברירת המחדל של framer-motion היא `reducedMotion: "never"`. עכשיו כל רכיבי `motion` באתר מכבדים את ההגדרה: תזוזה, הגדלה וסיבוב (`x`, `y`, `scale` וכו') קורים מיד, והדהייה (`opacity`) נשארת. מי שלא הגדיר הפחתת תנועה לא רואה שום שינוי.

- **מקור (framer-motion 12.23.22):** `MotionConfigContext.mjs` (ברירת המחדל `"never"`), `VisualElement.mjs` (עם `"user"` הערך נלקח מהעדפת המכשיר), `visual-element-target.mjs` (מאפיין "מיקומי" מקבל `type: false`, כלומר בלי אנימציה), ו-`keys-position.mjs` ב-motion-dom (רשימת המאפיינים המיקומיים: `width`, `height`, `top`, `left`, `right`, `bottom`, ו-`x`, `y`, `z`, `scale`, `rotate`, `skew` וכו').
- **ליישום מחדש:** ב-`client/src/App.tsx`, `import { MotionConfig } from "framer-motion";`, ולעטוף את מה שבתוך `ErrorBoundary` ב-`<MotionConfig reducedMotion="user">...</MotionConfig>`.

**אימות:** ב-Chromium מול build פרודקשן, 150ms אחרי שכותרת בלוק תהליך העבודה נכנסת למסך:
- **בלי הפחתת תנועה:** `transform: translateY(26.6px)` באמצע האנימציה, ו-`opacity` כ-0.33.
- **עם `reducedMotion: "reduce"`:** `transform: none`, ו-`opacity` כ-0.33 (הדהייה נשארת).
- **בקרה:** על הקוד בלי השינוי, גם עם הפחתת תנועה הבלוק זז (`translateY(26.6px)`).

## [2026-11-20] תמונת הכרטיס של CodeKeeper עברה ל-WebP: 779KB במקום 2.9MB, באותה רזולוציה

**קבצים שהשתנו:**
- `client/public/projects/codekeeper-card.webp` — (נוסף) תמונת הכרטיס של CodeKeeper ב-WebP
- `client/public/projects/codekeeper-card.jpg` — (נמחק) ה-JPEG המקורי
- `client/src/lib/projects.ts` — (שונה) ברשומה `codekeeper`: `image: "/projects/codekeeper-card.webp"`

**פירוט:**
התמונה של CodeKeeper הייתה JPEG של 2.9MB, כשכל שאר תמונות הכרטיס הן WebP של 170–265KB. היא הכבידה על טעינת דף הבית, ושימשה גם כתמונת השיתוף של עמוד הפרויקט. עכשיו היא WebP של 779KB, באותה רזולוציה בדיוק (2752x1536), כך שאין אובדן פרטים מהקטנה.

- **ההמרה:** ב-Pillow, מהקובץ המקורי: `Image.open("codekeeper-card.jpg").convert("RGB").save("codekeeper-card.webp", "WEBP", quality=95, method=6)`.
- **למה איכות 95:** בעל הפרויקט ביקש איכות גבוהה ככל האפשר עד 1MB. מדדתי PSNR מול המקור ברזולוציה המלאה, ככל שהמספר גבוה יותר התמונה קרובה יותר למקור:
  - איכות 90: 499KB, 41.2dB
  - איכות 95: 779KB, 43.1dB
  - איכות 98: 1040KB, 43.9dB (כבר מעל 1MB)
  - ללא איבוד: 4029KB
  - לשם השוואה, ניסיון ראשון שהוקטן ל-1920 פיקסלים באיכות 85 יצא 236KB, אבל רק 30.5dB.

  מעל 95 הקובץ גדל מהר כמעט בלי שיפור.
- **שיתוף:** בעמוד הפרויקט ובעמוד ה-Ask AI שלו, og:image היא עכשיו `codekeeper-card.webp`, עם `og:image:type` image/webp ומידות 2752x1536, שנמדדות מהקובץ בבנייה.

**אימות:**
- `image-size` מודד את הקובץ החדש כ-2752x1536 webp.
- בדפדפן הכרטיס בדף הבית טוען אותו (`naturalWidth` 2752, אין בקשות שנכשלו).
- `scripts/check-seo.mjs` עובר, כולל סוג ומידות התמונה שהשרת מגיש.

**ליישום מחדש:**
1. להעתיק כמו שהוא את `client/public/projects/codekeeper-card.webp` מהריפו הזה (או להמיר לפי הפקודה למעלה), ולמחוק את `codekeeper-card.jpg`.
2. ב-`projects.ts`, להציב `image: "/projects/codekeeper-card.webp"` ברשומה `codekeeper`.

## [2026-11-19] בלוק "תהליך עבודה" בדף הבית, ממש לפני טופס יצירת הקשר

**קבצים שהשתנו:**
- `client/src/lib/workflow.ts` — (נוסף) הנוסח של הבלוק: הכותרת ושישה שלבים, עם הערה לשלב הראשון
- `client/src/components/WorkflowSteps.tsx` — (נוסף) רשימת השלבים כיומן של תהליך שרץ, עם אנימציה של ספינר שהופך ל-V מצויר
- `client/src/index.css` — (שונה) keyframes `workflow-check-draw` לציור ה-V
- `client/src/pages/Home.tsx` — (שונה) הסקשן החדש בין הבלוג לטופס יצירת הקשר; לסקשן יצירת הקשר כבר אין רקע

**פירוט:**
מבקר שראה את הפרויקטים ואת ההמלצות לא ידע מה הצעד הבא חוץ מטופס פנייה ריק. עכשיו, ממש לפני הטופס, יש בלוק שמסביר איך עובדים: מהאפיון, דרך שאלות ותכנון, ועד הצעת מחיר, מסירה וליווי. מתחתיו כפתור שגולל לטופס. הנוסח הוא של בעל הפרויקט, מילה במילה. כל שורה בנוסח המקורי היא שלב, והשורה שהתחילה ב-`>` היא הערה מתחת לשלב הראשון. רק הפסיקים שבסוף השורה הראשונה והשנייה הוסרו, כי כל שורה היא עכשיו שלב נפרד.

1. **`client/src/lib/workflow.ts`:** מייצא את `WorkflowStep { text: string; note?: string }`, את `workflowTitle = "תהליך עבודה"` ואת `workflowSteps`, שישה שלבים, לפי הסדר (להעתיק את הקובץ כמו שהוא, כי הטקסט חייב להיות זהה):
   1. `יושבים בצ'אט/זום, אתה שולח לי את האפיון של המערכת שאתה צריך שנבנה`, עם `note`: `לא הכוונה לקובץ אפיון מסודר וגדול בהכרח - הכוונה תפרט מה בדיוק אתה צריך, באילו תנאים, תדירות, כל הפרטים שיש לך על מה שאתה מתכנן שנבנה.`
   2. `אשאל אותך כמה שאלות על האפיון, ובמידת הצורך, אשאל אותך על עוד התאמות לצרכי העסק שלך שלא נכתבו באפיון`
   3. `אציג לך את התיכנון שלי, עם הסבר איך בדיוק המערכת תעבוד, ומה יידרש ממך > יהיו לך בקשות לשינויים > נשנה, עד שאתה מאה אחוז עם התיכנון.`
   4. `סיימנו את שלב התיכנון - אציג לך הצעת מחיר, והמחירים אצלי נמוכים ביחס למחירי השוק. אבל - המערכת שתקבל תהיה ברמה גבוהה.`
   5. `שלב הבא, אמסור לך את המערכת, עם הסבר מפורט על אופן התפעול שלה.`
   6. `אפשר לבקש שינויים, למשך 2 חודשים לאחר המסירה. ותיקונים גם אחרי זה, אני תמיד זמין.`
2. **`WorkflowSteps({ steps, className })`:** מבוסס על הרכיב agent-steps מספריית finesse (ציר צעדים: ספינר שהופך ל-V), עם השינויים האלה:
   - הריצה מתחילה כשהרשימה נכנסת למסך, ולא בכפתור "הרצה": `useInView(listRef, { once: true, margin: "-80px" })` מ-framer-motion.
   - state `current` (השלב שרץ): -1 לפני שהרשימה נראתה; כשהיא נראית הוא עובר ל-0, ו-`useEffect` עם `setTimeout` של 1100ms מקדם אותו בכל פעם בשלב אחד, עד `steps.length`.
   - `useReducedMotion()`: מי שביקש פחות תנועה מקבל מיד `current = steps.length`, כלומר כל השלבים גמורים, בלי ספינר ובלי ציור.
   - **מבנה כל שלב:** `<ol dir="rtl" className="space-y-5">`, וכל `<li className="flex items-start gap-3">` מכיל:
     - **מחוון** עגול 6x6 (`aria-hidden`) עם `border`. בשלב שממתין: `border-border` וריק. בשלב שרץ: `border-accent text-accent` עם SVG ספינר (`path d="M21 12a9 9 0 1 1-9-9"`, `className="h-3 w-3 animate-spin"`). בשלב שהסתיים: `border-primary bg-primary/15 text-primary` עם SVG של V (`path d="m4 12.5 5 5L20 6.5"`, `strokeDasharray="24"`, `animation: workflow-check-draw 0.35s ease-out both`, בלי האנימציה במצב של פחות תנועה).
     - **פסקה:** `leading-relaxed`, בצבע `text-muted-foreground` לשלב שממתין ו-`text-foreground/90` אחר כך, כך שהטקסט קריא גם לפני שהשלב הגיע אליו. בתחילתה תגית `<span dir="ltr" className="ml-2 font-mono text-sm">[n/6]</span>`, בצבע של מצב השלב (עמום, accent או primary). ה-`dir="ltr"` שומר על הסוגריים והלוכסן מלהתהפך בשורה עברית. הרווח הוא `ml-2` פיזי, כי `me-2` על תגית LTR יוצא בצד הלא נכון.
     - **ההערה:** `<blockquote className="mt-3 border-s-4 border-primary ps-4 text-sm italic text-muted-foreground">`, אותו מראה כמו ציטוט בבלוג (`.prose blockquote` ב-`blog-styles.css`).
3. **`index.css`:** ליד שאר ה-keyframes: `@keyframes workflow-check-draw { from { stroke-dashoffset: 24; } to { stroke-dashoffset: 0; } }`.
4. **`Home.tsx`:**
   - **מיקום:** סקשן חדש בין הבלוג (`$ git log --blog`) לסקשן יצירת הקשר: `<section className="py-20 bg-card/50">` עם `container max-w-3xl`.
   - **כותרת:** כמו בשאר הסקשנים, `FadeInSection` עם האייקון `Workflow` מ-lucide-react (`h-8 w-8 text-accent`), `h2` `$ ./workflow.sh` (`text-3xl md:text-4xl font-bold text-accent neon-glow`), ו-`<p dir="rtl" className="text-muted-foreground text-lg">{workflowTitle}</p>`.
   - **חלון:** `FadeInSection delay={0.15}` עם `terminal-window`, כותרת חלון עם שלוש הנקודות ו-`workflow.log`, ובתוכו `p-8` עם `<WorkflowSteps steps={workflowSteps} />`.
   - **כפתור:** מתחת לשלבים, `<div dir="rtl" className="mt-8">` עם כפתור זהה ל-Contact Me שב-Hero (`variant="outline"`, `border-accent text-accent hover:bg-accent/10 transition-all hover:scale-105`, אייקון `Mail`, `dir="ltr"` על הכפתור), שגולל ל-`#contact` ב-`scrollIntoView({ behavior: 'smooth' })`.
   - **רקע:** לסקשן יצירת הקשר הוסר `bg-card/50`, כדי שהרקעים ימשיכו להתחלף: הבלוג בלי רקע, תהליך העבודה עם רקע, יצירת הקשר בלי.

**אימות:** ב-Chromium מול build פרודקשן, בטאבלט (1366x1024) ובנייד (390x844):
- **סדר הסקשנים:** `$ git log --blog`, `$ ./workflow.sh`, `$ ./contact.sh`.
- **האנימציה:** לפני הגלילה כל השלבים ממתינים. חצי שנייה אחרי שהבלוק נכנס למסך השלב הראשון רץ, אחרי 2.8 שניות שניים גמורים והשלישי רץ, ואחרי 7.4 שניות כל השישה גמורים. עם `prefers-reduced-motion: reduce` כל השישה גמורים מיד.
- **הטקסט:** השלבים זהים לנוסח. `[1/6]` מוצג משמאל לימין, צמוד לקצה הימני של השורה, עם רווח של 8 פיקסלים מהטקסט.
- **ההערה:** הסגנון המחושב שלה (קו של 4px בצד ימין, ריווח 16px, צבע, נטוי) זהה לזה של ציטוט בפוסט בבלוג.
- **הכפתור:** לחיצה על Contact Me מביאה את הטופס למסך.
- **נייד:** אין גלילה אופקית. אין שגיאות בדף.

## [2026-11-19] קישור דף נחיתה חדש ל-AI Business Chatbot

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) השדה `repo` של `ai-business-bot`

**פירוט:**
כפתור "Landing Page" של AI Business Chatbot (השדה `repo`, עם `repoLabel: "Landing Page"`) מצביע עכשיו על `https://amirbiron.github.io/ChatBotLanding/` במקום `https://amirbiron.github.io/Chatbot4U/`. הכתובת החדשה מחזירה 200. **ליישום מחדש:** להחליף את הערך של `repo` ברשומה `ai-business-bot`.

## [2026-11-19] לכל עמוד כותרת, תיאור, תמונה ו-og:url משלו כשמשתפים קישור, וכותרת לשונית שמתעדכנת בניווט

**קבצים שהשתנו:**
- `client/src/lib/page-meta.ts` — (נוסף) הכותרת, התיאור, סוג ה-og ותמונת השיתוף של כל עמוד באתר, מתוך נתוני הפרויקטים, ההמלצות והבלוג
- `client/index.html` — (שונה) התגיות הקבועות (title, description, og:*, twitter:*) הוחלפו בסמן `<!-- page-meta -->`. author ו-keywords נשארו
- `vite.config.ts` — (שונה) הפלאגין `vitePluginSitemap` הפך ל-`vitePluginSeo`: מייצר גם את תגיות ה-head של כל עמוד, וכותב את `dist/page-html.json`
- `package.json`, `pnpm-lock.yaml` — (שונה) חבילת הפיתוח `image-size` 2.0.4, למדידת תמונות השיתוף בזמן הבנייה
- `shared/const.ts` — (שונה) הקבוע `PAGE_HTML_FILE` והטיפוס `PageHtmlFile`, משותפים לבנייה ולשרת
- `server/index.ts` — (שונה) עמוד שיש לו head משלו מוגש עם ה-head שלו, ואותו עמוד עם לוכסן בסוף מופנה לכתובת בלי הלוכסן
- `client/src/App.tsx` — (שונה) `usePageTitle`: כותרת הלשונית מתעדכנת בכל מעבר עמוד

**פירוט:**
האתר הוא SPA, והשרת הגיש את אותו `index.html` לכל כתובת. לכן כל קישור לפוסט, לפרויקט או להמלצה ששותף בטלגרם, בווטסאפ או בפייסבוק הציג את הכותרת והתיאור של דף הבית, כי הסורקים שלהם קוראים רק את ה-HTML הראשוני ולא מריצים JavaScript. גם `og:url` הצביע תמיד על דף הבית, ופייסבוק מצרף את הלייקים והשיתופים לכתובת הזו ("Likes and Shares for this URL will aggregate at this URL", https://developers.facebook.com/docs/sharing/webmasters/#basic). גוגל ראה כותרת אחת לכל 22 העמודים. עכשיו כל עמוד מוגש עם head משלו, וגם כותרת הלשונית מתעדכנת כשעוברים בין עמודים בתוך האתר (עד עכשיו היא נשארה "אמיר בירון | Automation Developer" בכל עמוד).

1. **המקור היחיד: `client/src/lib/page-meta.ts`.** מייצא `SITE_NAME = "אמיר בירון"`, את הממשק `PageMeta` (`path`, `title`, `description`, `type: "website" | "article"`, `inSitemap`, ו-`image?` אופציונלי: תמונת השיתוף של העמוד, כנתיב מתוך `client/public` או ככתובת מלאה), את המערך `pages` ואת הפונקציה `getPageMeta(path)`, שמחזירה את המטא של הנתיב, או של דף הבית לנתיב לא מוכר. הקובץ מייבא רק את `./blog`, `./projects` ו-`./testimonials` בנתיב יחסי, כי גם `vite.config.ts` טוען אותו. העמודים, לפי הסדר:
   - דף הבית `/`: כותרת `אמיר בירון | Automation Developer` (כמו שהייתה), והתיאור שהיה ב-`index.html`.
   - `/project/<slug>`: כותרת `<project.title> | אמיר בירון`, תיאור `project.description`, `image: project.image || undefined` (תמונת הכרטיס של הפרויקט).
   - `/project/<slug>/ask-ai`, רק לפרויקט עם `askAi`: כותרת `AI Agent — <project.title> | אמיר בירון` (כמו הכותרת בעמוד הצ'אט), תיאור `${intro.before} ${intro.highlight} ${intro.after}` (משפט הפתיחה של הסוכן), אותה `image` כמו של הפרויקט. `inSitemap: false`.
   - `/testimonial/<slug>`: כותרת `המלצה: <clientName> | אמיר בירון`, תיאור `shortQuote`.
   - `/blog/<slug>`: כותרת `<post.title> | אמיר בירון`, תיאור `excerpt`, `type: "article"`.
   - כל השאר `type: "website"`. ה-slug עובר `encodeURIComponent`, כמו במפת האתר.
2. **`client/index.html`:** במקום `<title>`, `meta description`, תגיות `og:*` ותגיות `twitter:*` יש עכשיו שורה אחת, `<!-- page-meta -->`, עם הערה מעליה שמסבירה אותה. `author` ו-`keywords` נשארו כמו שהם.
3. **`vitePluginSeo` ב-`vite.config.ts`** (בלי `apply`, כדי שירוץ גם בשרת הפיתוח):
   - `configResolved`: קורא את `config.env.VITE_SITE_URL` דרך `resolveSiteUrl` (קיימת). כשהכתובת חסרה, האזהרה בלוג מופיעה רק בבנייה (`config.command === "build"`).
   - `transformIndexHtml(html)` (פונקציה רגילה, בלי `order`): מפצל את ה-HTML לפי הסמן, זורק שגיאה אם הוא לא מופיע בדיוק פעם אחת, ומכניס במקומו את `renderPageHead(getPageMeta("/"), siteUrl)`.
   - `writeBundle(options)`: קורא את `index.html` הבנוי מ-`options.dir`, מפצל אותו לפי ה-head של דף הבית (שגיאת בנייה אם הוא לא מופיע בדיוק פעם אחת, או אם לשני עמודים יש אותו נתיב), וכותב ל-`path.join(options.dir, "..", "page-html.json")` את `{ before, after, heads }`: שני החלקים של `index.html`, ומפה מנתיב (כל עמוד חוץ מ-`/`) ל-head שלו. ה-HTML נשמר פעם אחת ולא עותק לכל עמוד, כי `vite-plugin-manus-runtime` מטמיע ב-`index.html` סקריפט של כ-360KB. הקובץ יוצא כ-410KB, ולא כ-6MB.
   - `generateBundle`: מפת האתר ו-robots.txt כמו קודם, אבל הנתיבים נלקחים מ-`pages.filter(p => p.inSitemap)`. `sitemap.xml` ו-`robots.txt` יוצאים זהים בבייטים לגרסה הקודמת.
   - `renderPageHead(page, siteUrl)` מחזירה, לפי הסדר, ממוזגות ב-`"\n    "`: `<title>`, `meta name="description"`, `link rel="canonical"`, `og:type`, `og:title`, `og:description`, `og:url`, `og:image` עם `og:image:width`, `og:image:height` ו-`og:image:type` (לפי `shareImage`, ראו בהמשך), `og:locale` he_IL, `og:site_name` Amir Biron Portfolio, `twitter:card` summary_large_image, `twitter:title`, `twitter:description`, `twitter:image`. og:title ו-twitter:title זהים ל-`<title>`. כל ערך עובר `escapeHtml` (בריחה ל-`&`, `<`, `>`, `"`). כשאין `siteUrl`, התגיות שדורשות כתובת מלאה (canonical, og:url, og:image ושלוש תגיות הגודל שלה, twitter:image) מושמטות. עד עכשיו נשאר בהן הטקסט `%VITE_SITE_URL%` כמו שהוא.
   - הקישור הקנוני חדש. הוא ב-head של ה-HTML המקורי, בכתובת מלאה, ומצביע על העמוד עצמו, כמו שגוגל ממליץ (https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls). og:url של דף הבית הוא עכשיו `<siteUrl>/` עם לוכסן בסוף, כמו בקישור הקנוני ובמפת האתר.
   - **תמונת השיתוף (`shareImage(page, siteUrl, imageSizes)`):** לעמוד בלי `image` (דף הבית, ההמלצות והבלוג) — `<siteUrl>/og-preview.png`, עם `og:image:width` 1200, `og:image:height` 630 ו-`og:image:type` image/png. לעמוד עם `image` (עמודי הפרויקטים ועמודי ה-Ask AI שלהם) — נתיב שמתחיל ב-`/` מקבל את `siteUrl` לפניו, כמו og:url, וכתובת `http(s)://` נשארת כמו שהיא. `og:image:type` נקבע לפי הסיומת מהטבלה `IMAGE_TYPES` (`.png` image/png, `.jpg`/`.jpeg` image/jpeg, `.webp` image/webp), וסיומת אחרת מקבלת תמונה בלי `og:image:type`. כל 10 תמונות הכרטיס הן WebP (CodeKeeper הומרה ל-WebP ברשומה נפרדת, 2026-11-20). בעל הפרויקט בדק שווטסאפ מציג WebP בתצוגה מקדימה.
   - **מידות תמונות העמודים נמדדות מהקובץ:** חבילת פיתוח חדשה, `image-size` בגרסה נעוצה `2.0.4` (`pnpm add -D -E image-size@2.0.4`, בלי תלויות משלה). ב-`configResolved` נשמר `config.publicDir` (`client/public`). ב-`writeBundle`, לפני בניית ה-heads, `measureShareImages(publicDir, warn)` עובר על ה-`image` הייחודיים שמתחילים ב-`/`, קורא כל קובץ (`path.join(publicDir, image)`) ומודד אותו ב-`imageSize(new Uint8Array(buffer))` מ-`image-size`. התוצאה היא `Map` מנתיב ל-`{ width, height }` (הטיפוס `ImageSizes`), ו-`renderPageHead(page, siteUrl, imageSizes)` מעביר אותה ל-`shareImage`, שמוסיף `og:image:width`/`og:image:height` כשיש מידות. קובץ שלא נמדד (חסר, סוג לא מוכר, או תג EXIF orientation שאינו 1) כותב אזהרה בלוג הבנייה (`this.warn`), והתמונה יוצאת בלי מידות. הבנייה לא נכשלת בגלל זה. המידות נשארות נכונות גם כשמחליפים תמונה, בלי לעדכן מספרים ביד.
4. **`shared/const.ts`:** `export const PAGE_HTML_FILE = "page-html.json";` והממשק `PageHtmlFile { before: string; after: string; heads: Record<string, string> }`.
5. **`server/index.ts`:** פונקציה `loadPageHtml(file)` קוראת את הקובץ פעם אחת בעלייה, בודקת את המבנה (`before` ו-`after` מחרוזות, `heads` אובייקט שכל ערכיו מחרוזות), ומחזירה פונקציה שמקבלת נתיב ומחזירה `before + head + after`, או `undefined` לנתיב בלי head. ה-heads נשמרים ב-`Map`, כדי שנתיב כמו `/constructor` לא ימצא משהו מ-`Object.prototype`. קובץ חסר או פגום כותב אזהרה בלוג ומחזיר תמיד `undefined`: כל עמוד מקבל את `index.html` כמו קודם, והשרת לא נופל. הקובץ נטען מ-`path.resolve(staticPath, "..", PAGE_HTML_FILE)`, לפני ה-`app.get("*")`. ב-`app.get("*")`, קודם: אם `req.path` ארוך מתו אחד, נגמר ב-`/`, ובלי הלוכסן יש לו HTML (עמוד מוכר), `res.redirect(301, <הנתיב בלי הלוכסן> + <מחרוזת השאילתה מ-req.url, אם יש>)`. הסיבה: wouter (דרך regexparam, שהתבנית שלו נגמרת ב-`\/?$`) מציג את `/project/x/` כעמוד הפרויקט, אבל `req.path` שומר את הלוכסן, ולכן הכתובת הזו קיבלה את ה-head של דף הבית. ההפניה נותנת לכל עמוד כתובת אחת. אחר כך: אם יש HTML לנתיב (`req.path`), `res.set("Cache-Control", "public, max-age=0")` (אותה מדיניות ש-`sendFile` נתן לעמודים האלה, לפי מדידה) ו-`res.send(html)`, שקובע `text/html; charset=utf-8`, מוסיף ETag ועונה 304 לבקשה עדכנית. אחרת `sendFile(index.html)` כמו קודם. דף הבית מוגש מ-`express.static` כמו קודם, ו-`index.html` כבר מכיל את ה-head שלו. כתובת לא מוכרת מקבלת את ה-head של דף הבית, כמו קודם.
6. **`client/src/App.tsx`:** הוק `usePageTitle()`, שנקרא בתחילת `Router()`: `const [location] = useLocation();` ו-`useEffect(() => { document.title = getPageMeta(location).title; }, [location]);`. רק הכותרת מתעדכנת בניווט: שאר התגיות נקראות רק מה-HTML הראשוני, וגוגל מבקש ש-JavaScript לא ישנה את הקישור הקנוני.

**אימות:** מול שרת הייצור, ב-HTTP וב-Chromium, עם אותה מדידה על build בלי השינוי (בקרה):
- **בקרה:** בבנייה הקודמת כל 22 העמודים (20 במפה ועוד שני עמודי Ask AI) מחזירים את הכותרת והתיאור של דף הבית, `og:url` הוא `https://example.com`, ואין קישור קנוני. עם השינוי לכל עמוד הכותרת, התיאור, og:type, og:url והקישור הקנוני שלו, כל תגית בדיוק פעם אחת, וכל 22 הכותרות שונות זו מזו. ה-`&` בשם ההמלצה "WhatsApp & Telegram" מגיע כ-`&amp;`.
- **מטמון:** בקשה עם `If-None-Match` של ה-ETag מקבלת 304 בלי גוף, ו-HEAD מחזיר 200 עם `Content-Length`.
- **תמונות:** בעמודי הפרויקטים og:image היא תמונת הכרטיס, וכל תמונה מוגשת מהשרת עם `Content-Type` זהה ל-`og:image:type` שב-head (כולן WebP, ומוגשות כ-`image/webp`). המידות שב-head זהות למידות הקובץ שהשרת מגיש (הבדיקה מודדת את הבייטים שהגיעו ב-HTTP), ולמדידה עצמאית ב-PIL של כל 11 התמונות (למשל CodeKeeper 2752x1536, MentorOS 1536x1024).
- **לוכסן בסוף:** לכל 21 העמודים חוץ מדף הבית, `<נתיב>/?ref=check` מחזיר 301 עם `Location: <נתיב>?ref=check`. בדפדפן `/project/myagent/` מגיע ל-`/project/myagent` עם הכותרת "myAgent | אמיר בירון".
- **מוטציות:** קובץ `page-html.json` חסר או פגום (ערך שאינו מחרוזת): השרת עולה, כותב אזהרה, ומגיש את דף הבית לכל עמוד. עמוד אחד שה-head שלו נמחק מהקובץ: רק הוא נכשל בבדיקה. `page-meta.ts` בלי ההמלצות: הבדיקה נכשלת על המפה ועל og:url של שלושתן. תגית description בלי ערך, `og:image:type` שגוי, ושרת בלי ההפניה: כל אחד מהם מכשיל את הבדיקה.
- **בלי `VITE_SITE_URL`:** הבנייה עוברת עם אזהרה, אין `sitemap.xml`, ואין ב-HTML אף `%VITE_SITE_URL%`.
- **בדפדפן:** קליק מדף הבית לפוסט, חזרה אחורה, קליק לפרויקט ואז ל-Ask AI, בלי טעינה מחדש: הכותרות "12 מלכודות בבניית צ'אטבוט AI לפרודקשן | אמיר בירון", "אמיר בירון | Automation Developer", "CodeKeeper | אמיר בירון", "AI Agent — CodeKeeper | אמיר בירון". בבקרה הכותרת לא משתנה.

**ליישום מחדש:**
1. להעתיק כמו שהוא את `client/src/lib/page-meta.ts`.
2. ב-`client/index.html`, להחליף את `<title>`, את `meta name="description"`, ואת כל תגיות `og:*` ו-`twitter:*` בשורה `<!-- page-meta -->` (בדיוק פעם אחת בקובץ, וגם לא בתוך הערה אחרת).
3. ב-`vite.config.ts`, להחליף את שלושת ה-imports מ-`./client/src/lib/blog`, `./projects` ו-`./testimonials` ב-`import { getPageMeta, pages, type PageMeta } from "./client/src/lib/page-meta";` ו-`import { PAGE_HTML_FILE, type PageHtmlFile } from "./shared/const";`, ולהוסיף `import { imageSize } from "image-size";` (אחרי התקנת החבילה לפי סעיף 3), ולהחליף את `vitePluginSitemap` ב-`vitePluginSeo`, `PAGE_META_PLACEHOLDER`, `SHARE_IMAGE`, `IMAGE_TYPES`, `ImageSizes`, `renderPageHead`, `shareImage`, `measureShareImages` ו-`escapeHtml` מהריפו הזה (`resolveSiteUrl` ו-`escapeXml` נשארים). במערך `plugins`: `vitePluginSeo()` במקום `vitePluginSitemap()`.
4. ב-`shared/const.ts`, להוסיף את `PAGE_HTML_FILE` ואת `PageHtmlFile` לפי סעיף 4.
5. ב-`server/index.ts`, להוסיף `import fs from "fs";` ו-`import { PAGE_HTML_FILE, type PageHtmlFile } from "../shared/const";`, את `loadPageHtml` ואת `isPageHtmlFile` מעל `startServer`, ולעדכן את `app.get("*")` לפי סעיף 5: קודם ההפניה של לוכסן בסוף, ואחריה ההגשה עם ה-head.
6. ב-`client/src/App.tsx`, להוסיף את `useLocation` ל-import מ-wouter, `useEffect` ל-import מ-react, `import { getPageMeta } from "./lib/page-meta";`, ואת `usePageTitle` לפי סעיף 6.
7. לוודא שהבנייה רצה עם `VITE_SITE_URL` המלא של אותה סביבה. אחרי `pnpm build`, ב-`dist` צריך להיות `page-html.json` ליד `public`, ו-`curl <אתר>/blog/<slug>` צריך להחזיר את כותרת הפוסט ב-`<title>`.

## [2026-11-19] כפתור Demo מוצג רק כשיש לו קישור, וכפתור Code בפרויקט ללקוח מסביר שהקוד סגור

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) `demo` ו-`repo` אופציונליים, והערכים `"#"` נמחקו; שדה חדש `clientProject` לשישה פרויקטים
- `client/src/components/ExternalLinkButton.tsx` — (שונה) בלי המצב של קישור לא זמין (`"#"` ו-`unavailableMessage`)
- `client/src/pages/Home.tsx` — (שונה) כפתור ה-Demo בכרטיס הפרויקט מוצג רק כשיש `demo`
- `client/src/pages/ProjectPage.tsx` — (שונה) כפתור Demo מוצג רק כשיש `demo`; כפתור Code הוא קישור כשיש `repo`, ובפרויקט ללקוח בלי `repo` הוא מציג "קוד סגור - פרויקט ללקוח"; מיכל הכפתורים מוצג רק כשיש בו משהו

**פירוט:**
ב-4 פרויקטים (myAgent, LeadsFlow, ContentFlow, OfferFlow) כפתור ה-Demo הוביל ל-`"#"`, ובשישה כפתור ה-Code (גם FB Leads Scanner ו-MentorOS). לחיצה עליהם הקפיצה רק הודעה "Demo link - Feature coming soon" או "הקוד עדיין לא זמין", ולמבקר זה נראה כמו אתר שלא נגמר. כל ששת הפרויקטים האלה נבנו ללקוחות. עכשיו:
- **כפתור Demo** (בכרטיס בדף הבית ובעמוד הפרויקט) מוצג רק כשיש קישור. בכרטיס בדף הבית כפתור Details תופס את כל השורה כשאין דמו.
- **כפתור Code** בעמוד הפרויקט: כשיש `repo` הוא קישור, כמו קודם. בפרויקט ללקוח בלי `repo` הוא נשאר באותו מראה (אייקון GitHub והטקסט Code), ולחיצה עליו מציגה את ההודעה "קוד סגור - פרויקט ללקוח", באותו עיצוב של ההודעה הקודמת (`toast.info` של sonner). כך מי שמחפש את הקוד מקבל תשובה כנה, במקום "עדיין לא זמין". בפרויקט שאינו ללקוח ואין לו `repo`, אין כפתור Code.
- בעמוד פרויקט שאין לו אף כפתור (בלי דמו, בלי קוד, לא ללקוח ובלי Ask AI), גם המיכל של הכפתורים לא מרונדר, כדי שלא יישאר רווח ריק.

1. **`projects.ts`:** בממשק `ProjectData`, `demo?: string` ו-`repo?: string` (היו חובה), עם הערה שהיעדר השדה פירושו שאין כפתור. עשר השורות `demo: "#",` ו-`repo: "#",` נמחקו. השדות `demoLabel` ו-`repoLabel` לא השתנו. שדה חדש `clientProject?: true` (פרויקט שנבנה ללקוח), עם הערה. הוא מוגדר כ-`clientProject: true,` מיד אחרי השורה `title` בשישה פרויקטים: `myagent`, `fb-leads-scanner`, `leadsflow`, `contentflow`, `offerflow`, `mentoros`. השדה מפורש, ולא נגזר מהיעדר קישורים: AI Business Chatbot, למשל, אינו פרויקט ללקוח. השדה משפיע רק על כפתור Code, לא על כפתור הדמו.
2. **`ExternalLinkButton.tsx`:** נמחקו ה-prop `unavailableMessage`, הבדיקה `href === "#"` וה-import של `toast`. הרכיב תמיד מחזיר `<Button {...buttonProps} asChild><a href={href} target="_blank" rel="noopener">`.
3. **`Home.tsx`:** כפתור ה-Demo בכרטיס עטוף ב-`{project.demo && (...)}`, בלי `unavailableMessage`.
4. **`ProjectPage.tsx`:**
   - `import { toast } from "sonner";` ו-`type ComponentProps` ב-import מ-react. מעל `ProjectPage`, רכיב קטן שהנוסח שלו במקום אחד: `function ClosedCodeButton(props: Omit<ComponentProps<typeof Button>, "onClick">) { return <Button {...props} onClick={() => toast.info("קוד סגור - פרויקט ללקוח")} />; }`.
   - אחרי הבדיקה שהפרויקט קיים: `const hasActions = Boolean(project.demo || project.repo || project.clientProject || project.askAi);`. בכותרת ובתחתית העמוד, ה-`div` עם `flex gap-3` עטוף ב-`{hasActions && (...)}`.
   - כפתור Demo עטוף ב-`{project.demo && (...)}`, בלי `unavailableMessage`.
   - כפתור Code: `{project.repo ? (<ExternalLinkButton ...> כמו קודם, בלי unavailableMessage) : (project.clientProject && (<ClosedCodeButton ...>))}`. ל-`ClosedCodeButton` אותם `size`, `variant="outline"` ו-`className` של כפתור ה-Code באותו מקום, ובתוכו `<Github className="mr-2 h-3 w-3" />` (למעלה) או `h-4 w-4` (למטה) והטקסט `Code`.

**אימות:** ב-Chromium מול build פרודקשן, עם אותה מדידה על build בלי השינוי: בכרטיסים של ארבעת הפרויקטים בלי דמו אין כפתור (בבקרה: כפתור "Demo" שלא מוביל לשום מקום), ו-Details ברוחב 100% מהשורה במקום 48%. בעמוד myAgent בכותרת יש רק כפתור Code, ובעמודי FB Leads Scanner ו-MentorOS קישור Landing Page וכפתור Code. לחיצה על Code בשלושתם, למעלה ולמטה, מציגה "קוד סגור - פרויקט ללקוח". ב-AI Business Chatbot, ב-CodeKeeper ובשגרה בחוסר שגרה כל הכפתורים קישורים, עם היעדים הנכונים, כמו קודם. השגיאות ב-console זהות לבקרה, ואין שגיאות חדשות. כולן מסקריפט האנליטיקס ב-`index.html`, שהכתובת שלו נשארת `%VITE_ANALYTICS_ENDPOINT%/umami` כשהמשתנה לא מוגדר. זו בעיה קיימת, שלא קשורה לשינוי הזה.

**ליישום מחדש:** לפי סעיפים 1–4. אחרי השינוי לא נשאר `"#"` ב-`projects.ts`, לא נשאר `unavailableMessage` בשום קובץ, ו-`clientProject: true` מופיע בדיוק בשישה פרויקטים.

## [2026-11-08] הערות ומחרוזות בעברית בתוך קוד נקראות נכון, בבלוג ובצ'אט ה-AI

**קבצים שהשתנו:**
- `client/src/lib/rtl-code-tokens.ts` — (נוסף) עטיפת הטקסט העברי בתוך שורת קוד, ו-hook שמפעיל אותה
- `client/src/lib/hebrew.ts` — (נוסף) `isHebrewMajority`, משותף לבלוקי טקסט ולקטעים בתוך קוד
- `client/src/lib/rehype-rtl-code-blocks.ts` — (שונה) מייבא את `isHebrewMajority` מ-`hebrew.ts` במקום עותק משלו
- `client/src/pages/BlogPost.tsx` — (שונה) `ref` על תוכן המאמר ו-`useRtlCodeTokens`
- `client/src/pages/AskAI.tsx` — (שונה) `ref` על המיכל של ההודעות ו-`useRtlCodeTokens`

**פירוט:**
כל שורה בבלוק קוד מוצגת משמאל לימין. הערה כמו `// הצורה המינימלית של צומת hast שהתוסף צריך` התפרקה לשני קטעים עבריים משני צדי המילה `hast`, והם הוצגו בסדר הקריאה ההפוך. עכשיו הטקסט של הערה או מחרוזת שרובה עברית מוצג מימין לשמאל ונקרא כמו משפט עברי, ושורת הקוד עצמה, ההזחה וסימני ההערה נשארים במקומם.

1. **מה נעטף:** כל טוקן של Shiki (`[data-code-block] pre .line > span`) שכולו טקסט אחד ושרובו עברית (`isHebrewMajority`, אותו כלל כמו בבלוקי טקסט). בלוקים עם `rtl-code` לא נבדקים, כי הם כבר כולם מימין לשמאל.
2. **איך:** הטקסט מתחלק לשלושה: מה שלפני (רווחי ההזחה, סימן הערה בהתחלה: `//`, `#`, `--`, `/*`, `*`, `<!--`, `"""`, `'''`), הגוף, ומה שאחרי (סימן סגירה: `*/`, `-->`, `"""`, `'''`, ורווחים). רק הגוף נעטף ב-`<span dir="rtl">`. התכונה `dir` מבודדת אותו מהשורה (`unicode-bidi: isolate` מגיליון הסגנון של הדפדפן), בלי CSS. הטקסט של הבלוק נשאר זהה תו בתו.
3. **למה ההזחה וסימני ההערה בחוץ:** באב-טיפוס שעטף את הטוקן כולו (וגם בכלל CSS `unicode-bidi: plaintext` על כל טוקן), הרווחים של ההזחה עברו לצד ימין והערה מוזחת נדחפה לקצה השמאלי של הבלוק, ו-`<!--` ו-`-->` התהפכו ונראו שבורים.
4. **למה אחרי הרינדור:** Streamdown 1.4.0 קורא ל-Shiki עם שפה וערכת צבעים בלבד, בלי transformers, ואין לו הגדרה שמעבירה אותם. נבדק גם ב-1.6.11, וב-2.7.1 עם `@streamdown/code` 2.0.0, ששם האפשרות היחידה היא `themes`. לכן `useRtlCodeTokens(ref)` מריץ את העטיפה על ה-DOM, ו-`MutationObserver` מריץ אותה שוב בכל פעם ש-Streamdown מכניס HTML חדש. הצביעה של Shiki מגיעה אחרי הרינדור הראשון, ובעמוד Ask AI הודעות נוספות אחרי שהעמוד עלה. הפונקציה בטוחה להרצה חוזרת: טוקן שכבר נעטף מכיל אלמנט, והיא מדלגת עליו.

**אימות:** ב-Chromium מול build פרודקשן, אותה מדידה על build בלי השינוי (בקרה) ועם השינוי:
- **סדר הקריאה:** בכל ששת הפוסטים יש 131 קטעי קוד עם יותר ממילה אחת ועברית. נבדק אם סדר המילים בכל אחד מהם זהה לסדר של אותו טקסט בפסקה עם `dir="rtl"`. בבקרה זה נכון ל-65, כולם הערות שכולן עברית, ועם השינוי ל-128. שלושת הנותרים הם שורות קוד מעורבות שבהן העברית פחות מ-30% (JSON עם ערך בעברית, `shell=False + parts — ...`, `Distributed Lock במונגו – ...`), והן נשארות כמו שהן בכוונה.
- **שום דבר אחר לא זז:** מתוך 3,419 קטעי קוד בלי עברית, אחד זז בפיקסל אחד. הקצה השמאלי של אף אחת מ-141 השורות עם עברית לא זז, כלומר ההזחה נשמרה. הטקסט של כל 89 הבלוקים זהה לבקרה, וכפתור ההעתקה של בלוק מעתיק בדיוק את המקור.
- **רינדור מחדש:** לחיצה על "העתק" בראש המאמר (שינוי state) והחזרה למצב הרגיל אחרי שתי שניות: 41 עטיפות לפני ואחרי. ניווט בתוך האפליקציה לפוסט אחר: 22 עטיפות בפוסט החדש.
- **Ask AI** (עם API מדומה ותשובה שמגיעה אחרי 800ms): 2 עטיפות בתשובה הראשונה, שתיהן נשארות אחרי הקלדה בתיבה (רינדור מחדש), ו-3 אחרי תשובה שנייה. העמוד לא מזרים תשובות: הוא מקבל JSON שלם (`res.json()`) ומוסיף הודעה אחת. האפליקציה מרונדרת רק בדפדפן (`createRoot`), ולכן אין hydration. אין שגיאות ב-console.
- **ריצת מוטציה:** אותו קוד בלי ה-`MutationObserver`: 0 עטיפות, בבלוג וב-Ask AI. כלומר הבדיקות האלה מסוגלות להיכשל, וה-observer הכרחי.

**ליישום מחדש:**
1. להעתיק כמו שהם את `client/src/lib/rtl-code-tokens.ts` ואת `client/src/lib/hebrew.ts`. ב-`client/src/lib/rehype-rtl-code-blocks.ts`, למחוק את העותק המקומי של `isHebrewMajority` ושל `HEBREW_THRESHOLD`, ולייבא `import { isHebrewMajority } from "./hebrew";`.
2. ב-`client/src/pages/BlogPost.tsx`: `useRef` ב-import של react, `import { useRtlCodeTokens } from "@/lib/rtl-code-tokens";`, בתחילת `BlogPost` את `const contentRef = useRef<HTMLDivElement>(null); useRtlCodeTokens(contentRef);` (לפני ה-return המוקדם של 404), ו-`ref={contentRef}` על ה-`div` עם `prose prose-invert max-w-none`.
3. ב-`client/src/pages/AskAI.tsx`: אותו import, `const messagesRef = useRef<HTMLDivElement>(null); useRtlCodeTokens(messagesRef);` ליד `messagesEndRef`, ו-`ref={messagesRef}` על ה-`div` עם `container max-w-3xl py-8 space-y-6`.

## [2026-11-08] בלוק טקסט שרובו עברית מוצג בבלוג מימין לשמאל

**קבצים שהשתנו:**
- `client/src/lib/rehype-rtl-code-blocks.ts` — (נוסף) תוסף rehype שמסמן בלוק קוד של טקסט עברי במחלקה `rtl-code`
- `client/src/pages/BlogPost.tsx` — (שונה) התוסף נוסף לסוף רשימת תוספי ה-rehype
- `client/src/blog-styles.css` — (שונה) כלל שמציג בלוק מסומן מימין לשמאל

**פירוט:**
בלוקי קוד בבלוג מוצגים משמאל לימין, וזה נכון לקוד. בלוק שאין בו קוד בכלל, אלא הסבר או רשימת שלבים בעברית (למשל "שלב 1: מתקינים את החבילה"), הוצג משמאל לימין ומיושר לשמאל, כמו משפט הפוך. עכשיו בלוק כזה מוצג מימין לשמאל ומיושר לימין. הכלל הוא אותו כלל שמתואר בסעיף 4 של הפוסט `markdown-rtl-hebrew`, כמו ב-CodeKeeper:
1. לבלוק אין שם של שפת תכנות: בלי שם בכלל, או אחד מ-`plaintext`, `text`, `nohighlight`, `none`, `txt` (רגיש לאותיות גדולות). בלוק עם שם שפה, כמו `python` או `js`, לא נבדק, גם אם יש בו הרבה הערות בעברית.
2. יותר מ-30% מהתווים שנספרים בו עבריים: כל התווים בטווח U+0590 עד U+05FF, מול אותיות לטיניות. ספרות, רווחים ופיסוק לא נספרים.

הבדל אחד מ-CodeKeeper: `markdown` ו-`md` לא נחשבים כאן טקסט. ב-CodeKeeper קוד שבתוך בלוק עברי נעטף בנפרד משמאל לימין, ובבלוג אין עטיפה כזו, ולכן בלוק Markdown שיש בו דוגמת קוד (כמו מסמך הבדיקה שבסעיף 12 של הפוסט) היה מתהפך כולו, כולל הדוגמה.

איך זה עובד: התוסף רץ על עץ ה-hast, מוצא `pre > code`, ובודק את שם השפה (המחלקה `language-...`) ואת הטקסט. לבלוק שעומד בשני התנאים הוא מוסיף ל-`code` את המחלקה `rtl-code`. Streamdown מעביר את המחלקות של ה-`code` לשני ה-`div` עם `data-code-block` שעוטפים את ה-`pre` של Shiki, וב-CSS יש `.prose [data-code-block].rtl-code pre { direction: rtl; text-align: right; }`. רק ה-`pre` מתהפך, ופס הכותרת עם הכפתורים נשאר כמו בשאר הבלוקים.

**אימות:** ב-Chromium מול build פרודקשן, בכל ששת הפוסטים: לפני השינוי אף בלוק לא הוצג מימין לשמאל. אחריו בדיוק שני בלוקים מתהפכים, שניהם בפוסט `markdown-rtl-hebrew` ושניהם `text`: "שלב 1..." (100% עברית) והדוגמה "// הערה בעברית" (61%), שהפוסט מתאר כבלוק שיוצא מימין לשמאל. בלוקי `python` ו-`js` עם הרבה עברית (31% עד 68%, בגלל הערות) ומסמך הבדיקה (`markdown`, 78%) נשארו משמאל לימין.

**ליישום מחדש:**
1. להעתיק כמו שהוא את `client/src/lib/rehype-rtl-code-blocks.ts`.
2. ב-`client/src/pages/BlogPost.tsx`: `import { rehypeRtlCodeBlocks } from "@/lib/rehype-rtl-code-blocks";`, ולהוסיף את `rehypeRtlCodeBlocks` בסוף המערך `rehypePlugins`, אחרי `rehypeDirAuto`.
3. ב-`client/src/blog-styles.css`, אחרי הכלל של `.prose [data-code-block-container]`: `.prose [data-code-block].rtl-code pre { direction: rtl; text-align: right; }`.

## [2026-11-08] בלוקי קוד כהים וקריאים, ורשימות ממוספרות עם מספרים, בבלוג ובצ'אט ה-AI

**קבצים שהשתנו:**
- `client/src/index.css` — (שונה) שורת `@source` שמכניסה ל-Tailwind את המחלקות ש-Streamdown משתמש בהן
- `client/src/blog-styles.css` — (שונה) הקו של הציטוט מוגדר במלואו בבלוג, בתכונה לוגית

**פירוט:**
בלוקי קוד בשפה `text` (בלי צביעת תחביר) הוצגו בבלוג כמעט בלתי קריאים: טקסט בהיר על רקע לבן. ב-PR #22 ו-#32 בלוקים כאלה הוחלפו בטקסט רגיל, אבל הסיבה לא נמצאה.

הסיבה: Streamdown מרנדר כל בלוק קוד פעמיים, פעם בערכת צבעים בהירה עם המחלקה `dark:hidden` ופעם בכהה עם `hidden dark:block`, ומסתמך על כך ש-Tailwind ייצר את המחלקות האלה. Tailwind לא סורק את `node_modules`, ולכן ה-README של Streamdown (סעיף Installation) מורה להוסיף שורת `@source` לקובץ ה-CSS. השורה הזו חסרה, וב-CSS הבנוי לא היו `dark:hidden` ו-`dark:block` בכלל. כתוצאה, בכל הבלוקים הוצגה הגרסה הבהירה (רקע לבן), גם באתר הכהה. בבלוקי `text` לטוקנים אין צבע משלהם, והם קיבלו את `#e2e8f0` מ-`.prose pre code`: בהיר על לבן, ניגודיות 1.23. בשפות אחרות לכל מילה יש צבע משלה, ולכן שם הבעיה פחות בלטה.

1. **התיקון:** ב-`client/src/index.css`, מתחת ל-`@custom-variant dark`, נוספה השורה `@source "../../node_modules/streamdown/dist/index.js";`. נוצרו 40 כללי CSS חדשים, ואף כלל קיים לא הוסר.
2. **התוצאה** (נמדד בכרומיום מול build פרודקשן, בכל ששת הפוסטים): כל בלוקי הקוד מוצגים בגרסה הכהה (רקע `#24292e`), ובלוקי `text` בניגודיות 11.9 במקום 1.23. הניגודיות הנמוכה ביותר שנשארה היא האפור של הערות בקוד (3.05), כמו בערכת github-dark.
3. **מה עוד משתנה**, כי גם המחלקות האלה נוצרות עכשיו: רשימות ממוספרות מציגות מספרים (עד עכשיו היה להן `list-style: none`, בלי מספרים בכלל), לטבלאות יש רקע מעט בהיר יותר, יש מרווח של 16px מעל בלוקי קוד וטבלאות, ולתמונה יש כפתור הורדה כשמעבירים עליה עכבר. אין גלילה אופקית, לא בדסקטופ ולא במובייל.
4. **ציטוטים:** Streamdown נותן לציטוט את המחלקה `border-l-4`, וכשהיא נוצרה הופיע קו גם בצד שמאל של הציטוט. ב-`.prose blockquote`, במקום `border-right: 4px solid var(--primary)` יש עכשיו `border: 0` ואחריו `border-inline-start: 4px solid var(--primary)`: קו אחד, בצד שממנו קוראים (ימין).
5. **עמוד Ask AI** מרנדר גם הוא עם Streamdown בתוך `.prose`, ולכן התיקון חל גם עליו. נבדק עם תשובה מדומה: לפני התיקון הבלוק היה לבן והרשימה בלי מספרים, ואחריו הבלוק כהה, הרשימה ממוספרת, ולציטוט קו אחד.

**ליישום מחדש:**
1. ב-`client/src/index.css`, מתחת ל-`@custom-variant dark (&:is(.dark *));`, להוסיף `@source "../../node_modules/streamdown/dist/index.js";`. הנתיב יחסי לקובץ ה-CSS, ולכן מתאימים אותו אם `node_modules` יושבת במקום אחר.
2. ב-`client/src/blog-styles.css`, ב-`.prose blockquote`: להחליף את `border-right: 4px solid var(--primary);` בשתי שורות, `border: 0;` ו-`border-inline-start: 4px solid var(--primary);`.

## [2026-11-08] פוסט חדש על תצוגת Markdown בעברית, וקוד בתוך שורה ובטבלאות שכבר לא מתהפך בבלוג

**קבצים שהשתנו:**
- `client/src/lib/blog.ts` — (שונה) פוסט חדש בראש `blogPosts`, תחת המפתח `markdown-rtl-hebrew`
- `client/public/blog-images/markdown-rtl-hebrew-inline-code.png` — (נוסף) צילום המסך שבפתיח הפוסט
- `client/src/lib/rehype-dir-auto.ts` — (נוסף) תוסף rehype שמוסיף `dir="auto"` לקוד בתוך שורה ולתאי טבלה
- `client/src/pages/BlogPost.tsx` — (שונה) רשימת תוספי rehype משלו ל-Streamdown, והסרת שתי ההחלפות שרצו על התוכן לפני הרינדור
- `client/src/blog-styles.css` — (שונה) תאי טבלה מיושרים ל-`start` במקום `right`, ובלי ליגטורות בקוד
- `package.json`, `pnpm-lock.yaml` — (שונו) `rehype-harden` כתלות ישירה (`^1.1.5`, אותה גרסה ש-Streamdown כבר מביא)

**פירוט:**

1. **הפוסט.** כותרת: "תצוגת Markdown בעברית: איפה הדפדפן מנחש את הכיוון, ואיך מתקנים". תאריך `08-11-2026`. תקציר: "קוד בתוך משפט עברי מתהפך, וכך גם תאי טבלה ונוסחאות. מדריך לבניית תצוגת Markdown בעברית: איפה הדפדפן מנחש את הכיוון, ואיך מכריזים עליו במקומו, עם מדידות בכרומיום." המקור הוא המסמך `מדריך-תצוגת-Markdown-RTL.md` ב-CodeKeeper, שנכתב למפתחים שעובדים על הריפו, והוא עובד לפוסט כך:
   - נוסף פתיח עם הבעיה שהקורא מכיר: צילום מסך של משפט עברי שבו `foo()` מוצג `()foo` ו-`--flag` מוצג `flag--`, ומתחתיו אותו משפט אחרי התיקון.
   - הוסרו שני הפערים שהמסמך מודה בהם (קוד בתוך שורה ותאי טבלה שעוד לא תוקנו בתצוגת המסמך של CodeKeeper), והאזהרה שבראשו על מזהים שמוצגים בו הפוך. סעיפים 6 ו-7 מציגים את הפתרון בלי לייחס אותו למימוש מסוים.
   - הוסר מה שפנימי: ה-commit, מספרי הגרסאות של הספריות, שמות הקבצים והבדיקות בריפו, והנספח "איפה כל דבר ב-CodeBot". הפרויקט נקרא בפוסט CodeKeeper (השם הציבורי שלו באתר), עם קישור ל-`/project/codekeeper`.
   - הקול: משפטים בגוף ראשון של הסוכן ("השוויתי", "הוספתי", "בדיקה שכתבתי") נוסחו מחדש כ"נמדד". בפתיח ובסעיף 13 כתוב בגלוי שהמדידות נעשו עם Claude Code, וסעיף 13 מספר איך ריצת הבקרה תפסה בדיקה שלא הייתה מסוגלת להיכשל.
   - תיבות `::: warning` / `::: note` הומרו לציטוט עם כותרת מודגשת (`> **...**`), כי Streamdown לא תומך בתחביר הזה. החלופה של CSS לקוד בשורה, שהייתה בתוך תיבה עם בלוק קוד, הפכה לתת-סעיף רגיל.
   - שם הקובץ העברי שבדוגמאות הוחלף ל-`מדריך-התקנה.md`, ושלוש הטענות עליו (בלי כלל, עם `dir="auto"`, עם כלל ה-CSS) נמדדו מחדש עם השם החדש.
   - נוסף לסעיף 6 תת-סעיף "ואם התצוגה בנויה ב-React", עם הקוד של התוסף שנכנס לבלוג (סעיף 3 כאן) ועם מה שנמדד בבלוג עצמו לפני התיקון.
2. **קוד בתוך שורה ותאי טבלה (`rehype-dir-auto.ts`).** הבלוג כתוב מימין לשמאל (`.prose { direction: rtl }`), וקוד בתוך שורה ירש את הכיוון הזה. נמדד ב-Chromium לפני התיקון: 38 מתוך 44 קטעי הקוד באנגלית במדריך לבוט טרמינל הוצגו הפוך (`/start` כ-`start/`, `@BotFather` כ-`BotFather@`), וגם `[HANDOFF]`, `any([])`, `gc.collect()`, `<script>` ותאי טבלה כמו `~20MB`. התוסף עובר על העץ של hast ומוסיף `dir: "auto"` לכל `code` שההורה שלו אינו `pre`, ולכל `th` ו-`td`. הוא לא מייבא כלום. חשוב שהוא מכסה גם את התא וגם את הקוד שבתוכו: הדפדפן מדלג על אלמנטים עם `dir` משלהם כשהוא מחליט על הכיוון של התא, ולכן תא שנפתח בקוד ואחריו עברית נשאר מימין לשמאל (נמדד: בלי `dir` על הקוד, אותו תא יוצא משמאל לימין).
3. **רשימת התוספים ב-`BlogPost.tsx`.** `rehypePlugins` של Streamdown מחליף את רשימת ברירת המחדל ולא מוסיף עליה, ולכן היא נבנית במלואה, באותו סדר: `harden`, `defaultRehypePlugins.raw`, `defaultRehypePlugins.katex`, ובסוף `rehypeDirAuto`. ההגדרות של `harden` הן ברירת המחדל של Streamdown 1.4.0 (`allowedImagePrefixes: ["*"]`, `allowedLinkPrefixes: ["*"]`, `allowDataImages: true`), ועוד `defaultOrigin: window.location.origin`. בלעדיו rehype-harden חוסם כל תמונה וקישור עם נתיב יחסי (נמדד: התמונה של הפוסט הוצגה כ-`[Image blocked: ...]`). `harden` מיובא מ-`rehype-harden`, כמו בדוגמה ב-README של Streamdown.
4. **הוסרו שתי ההחלפות שרצו על `post.content` לפני הרינדור** (`/```\n(?!\n)/g` ו-`/([^\n])\n---/g`). הן נגעו גם בתוך בלוקי קוד, והכניסו שורות ריקות למסמך הבדיקה שבסעיף 12 של הפוסט. נמדד: בלעדיהן, ה-HTML של חמשת הפוסטים הקודמים זהה לחלוטין למה שהיה איתן.
5. **CSS.** ב-`.prose th, .prose td` היישור הוא `text-align: start` במקום `right`: תא עברי מיושר לימין, ותא שמתחיל באות לטינית, כמו `/start`, מיושר לשמאל. אין שם `direction`, כי כלל CSS גובר על `dir`. ב-`.prose code` נוסף `font-variant-ligatures: none`: הגופן JetBrains Mono מחבר `--` לסימן אחד, ו-`--flag` הוצג "-- flag" עם רווח. זה משפיע על כל הקוד בבלוג, גם בבלוקים.
6. **הנתיב של התמונה.** התמונה יושבת ב-`client/public/blog-images/` ולא ב-`client/public/blog/<slug>/`, כי תיקייה בנתיב של עמוד הפוסט גורמת לשרת הסטטי להפנות את `/blog/<slug>` ל-`/blog/<slug>/`.

**אימות:** ה-`content` הוערך כ-JavaScript והושווה למקור תו בתו (זהה, וגם ה-sha256). ב-Chromium דרך Playwright, מול build פרודקשן, לפני התיקון ואחריו: בפוסט החדש כל 193 קטעי הקוד בשורה קיבלו `dir="auto"`, ואף קטע שמתחיל באות לטינית לא מוצג הפוך (לפני: 52). 22 בלוקי הקוד שבו זהים למקור (לפני: מסמך הבדיקה קיבל שורות ריקות). התמונה נטענת, הקישור ל-`/project/codekeeper` לא נחסם, ואין שאריות של `$$`, `*` או `` ` `` מחוץ לקוד. בחמשת הפוסטים הקודמים ה-HTML זהה לחלוטין, חוץ מ-`dir="auto"` שנוסף בדיוק על הקוד בשורה ועל התאים, ומספר הקטעים ההפוכים ירד מ-43 ל-0. במובייל (iPhone 13) אין גלילה אופקית.

**ליישום מחדש:**
1. להעתיק כמו שהם מהריפו הזה את `client/src/lib/rehype-dir-auto.ts` ואת `client/public/blog-images/markdown-rtl-hebrew-inline-code.png`.
2. להוסיף את התלות: `pnpm add rehype-harden@^1.1.5`.
3. ב-`client/src/pages/BlogPost.tsx`: להעתיק את ה-imports ואת `const rehypePlugins` שמעל `CopyArticleButton`, ולהחליף את כל ה-`<Streamdown>{post.content.replace(...).replace(...)}</Streamdown>` ב-`<Streamdown rehypePlugins={rehypePlugins}>{post.content}</Streamdown>`.
4. ב-`client/src/blog-styles.css`: `text-align: start` ב-`.prose th, .prose td`, ו-`font-variant-ligatures: none` ב-`.prose code`.
5. ב-`client/src/lib/blog.ts`: להעתיק כמו שהוא את כל הערך `"markdown-rtl-hebrew"` (הכותרת, התאריך, התקציר וה-`content`) לראש האובייקט `blogPosts`. כללי ה-escape בתוך ה-template literal: כל `\` נכתב `\\` (למשל `/[\\u200B-\\u200D\\uFEFF]/g`, כדי שבפוסט יופיע ה-escape ולא התו הבלתי נראה), כל backtick נכתב `` \` ``, וכל `${` נכתב `\${`.

## [2026-10-31] קישורים אמיתיים במקום כפתורי ניווט, ומפת אתר (sitemap.xml) ו-robots.txt שנבנים אוטומטית

**קבצים שהשתנו:**
- `client/src/components/ExternalLinkButton.tsx` — (נוסף) כפתור שהוא קישור חיצוני אמיתי, שנפתח בלשונית חדשה
- `client/src/lib/blog.ts` — (נוסף) פוסטי הבלוג, כמקור יחיד לדף הבית, לעמוד הפוסט ולמפת האתר
- `client/src/pages/Home.tsx` — (שונה) כל הניווט דרך קישורים; רשימת הבלוג נקראת מ-`lib/blog.ts`
- `client/src/pages/ProjectPage.tsx`, `client/src/pages/BlogPost.tsx`, `client/src/pages/TestimonialPage.tsx`, `client/src/pages/AskAI.tsx`, `client/src/pages/NotFound.tsx` — (שונו) כל הניווט דרך קישורים; ב-`BlogPost.tsx` הוסרה מפת הפוסטים, שעברה ל-`lib/blog.ts`
- `vite.config.ts` — (שונה) פלאגין שמייצר `sitemap.xml` ו-`robots.txt` בזמן הבנייה

**פירוט:**
עד עכשיו כל הניווט באתר נעשה בכפתורים עם `onClick` (‏`setLocation` של wouter, או `window.open` לכתובות חיצוניות), ולא היה באתר אף קישור `<a href>`. גוגל עוקב רק אחרי קישורים כאלה ("Google can only crawl your link if it's an `<a>` HTML element with an `href` attribute", מתוך https://developers.google.com/search/docs/crawling-indexing/links-crawlable), כך שהעמודים הפנימיים לא היו נגישים לו מדף הבית. גם מבקרים לא יכלו לפתוח פרויקט בלשונית חדשה או להעתיק אליו קישור. עכשיו כל רכיב ניווט הוא קישור אמיתי, והמראה לא השתנה, חוץ משינוי קטן ב"פוסטים נוספים" שמתואר בסעיף 3 (נבדק בהשוואת פיקסלים של כל רכיב לפני ואחרי). בנוסף, האתר מגיש מפת אתר ו-robots.txt שנבנים מהנתונים עצמם, כך שפרויקט, המלצה או פוסט חדש נכנסים אליהם לבד.

1. **ניווט פנימי:** כל כפתור שקרא ל-`setLocation(...)` הפך ל-`<Button asChild><Link href="...">...</Link></Button>` (‏`Link` מ-wouter מייצר `<a href>`, מנווט בלי טעינה מחדש, ומשאיר לדפדפן קליק עם Ctrl או קליק אמצעי, שפותחים לשונית חדשה). הקלאסים של הכפתור לא השתנו. `useLocation` הוסר מכל העמודים.
2. **כרטיסי ההמלצות והבלוג בדף הבית:** הכרטיס כולו עטוף ב-`<Link href="..." className="block h-full">`, וה-`onClick` הוסר מה-`Card`. הכפתור "Open_Attachment.exe" שבתוך כרטיס ההמלצה הפך ל-`<Button asChild ...><span>Open_Attachment.exe</span></Button>`: הוא נראה אותו דבר, אבל אינו רכיב לחיץ נפרד, כי קישור לא יכול להכיל רכיב לחיץ נוסף.
3. **"הפרויקט הבא" ו"פוסטים נוספים":** ה-`<button>` הפך ל-`<Link>` עם אותו `className`. הקריאה ל-`window.scrollTo(0, 0)` שהייתה בקליק הוסרה, כי ה-`useEffect` שבראש העמוד כבר גולל לראש כשה-slug מתחלף. שינוי קטן במראה של "פוסטים נוספים": כפתור (`<button>`) ממרכז את התוכן שלו אנכית, ולכן בכרטיס עם כותרת של שורה אחת, ליד כרטיס עם כותרת של שתי שורות, הכותרת העליונה (הנקודות ושם הקובץ) "צנחה" כ-9 פיקסלים. בקישור התוכן מתחיל מלמעלה, והכותרות מיושרות בכל השורה, כמו בשאר חלונות הטרמינל באתר.
4. **קישורים חיצוניים:** קומפוננטה חדשה `ExternalLinkButton` (קובץ חדש), שמקבלת `href`, `unavailableMessage` אופציונלי וכל ה-props של `Button`, ומחזירה `<Button asChild><a href={href} target="_blank" rel="noopener">`. כשה-`href` הוא `"#"` (קישור שעוד לא זמין בנתוני הפרויקטים), היא מחזירה כפתור רגיל שמציג `toast.info(unavailableMessage)`, כמו קודם. היא משמשת לכפתורי GitHub ו-Telegram בדף הבית (למעלה ובפוטר), ל-Demo בכרטיס הפרויקט, ול-Demo ול-Code בעמוד הפרויקט (למעלה ולמטה). ‏`rel="noopener"` בלי `noreferrer`, כדי שהאתר שנפתח ימשיך לקבל את ה-Referer כמו עם `window.open`.
5. **קישור המייל בפוטר:** `<Button asChild ...><a href="mailto:amirbiron@gmail.com">`, בלי `target`, כי `mailto:` נפתח בתוכנת המייל. לשלושת האייקונים בפוטר נוסף `aria-label` ("GitHub", "Telegram", "Email").
6. **פוסטי הבלוג במקור אחד:** עד עכשיו הפוסטים הופיעו פעמיים: המפה המלאה (כותרת, תאריך ותוכן) ב-`BlogPost.tsx`, ועותק של הכותרות והתאריכים עם תקציר ב-`Home.tsx`. המפה עברה כמו שהיא ל-`client/src/lib/blog.ts` (התוכן הושווה תו בתו לפני ואחרי), לכל פוסט נוסף השדה `excerpt` מדף הבית, והסדר הוא מהחדש לישן, כמו בדף הבית. הקובץ מייצא את `blogPosts` ואת `blogSlugs` (רשימת המפתחות, באותו סדר). דף הבית עובר על `blogSlugs`, ועמוד הפוסט מייבא את שניהם. כתוצאה מכך גם "פוסטים נוספים" שבתחתית פוסט מוצגים עכשיו מהחדש לישן.
7. **מפת אתר ו-robots.txt:** ב-`vite.config.ts` נוסף הפלאגין `vitePluginSitemap` (‏`apply: "build"`), שמייבא את `projects`, `testimonials` ו-`blogSlugs` ישירות מהקבצים ב-`client/src/lib` (ולכן הקבצים האלה לא יכולים לייבא דבר). ב-`generateBundle` הוא פולט שני קבצים לשורש הבנייה: `sitemap.xml` עם 19 כתובות (דף הבית, `/project/<slug>`, `/testimonial/<slug>`, `/blog/<slug>`), ו-`robots.txt` עם `User-agent: *`, `Allow: /` והשורה `Sitemap: <כתובת האתר>/sitemap.xml`. עמודי ה-Ask AI לא נכנסים למפה, כי הם חלון צ'אט בלי תוכן משלהם. אין `<lastmod>`, כי גוגל משתמש בו רק כשהוא מדויק, ואין תאריך עדכון אמין לכל עמוד.
8. **`VITE_SITE_URL` נדרש למפה:** המפה ו-robots.txt צריכים כתובות מלאות, ולכן הפלאגין קורא את `VITE_SITE_URL` (מ-`config.env`, אותו מקור שממלא את תגיות ה-og ב-`index.html`). כשהמשתנה חסר או אינו כתובת `http(s)` מלאה, הבנייה **לא** נכשלת, כדי לא לעצור פריסה בגלל קובץ SEO: היא כותבת אזהרה בלוג הבנייה (`[sitemap] VITE_SITE_URL is missing...`), לא מייצרת `sitemap.xml`, ומייצרת `robots.txt` בלי השורה `Sitemap`.

**ליישום מחדש:**
1. להעתיק את `client/src/components/ExternalLinkButton.tsx` ואת `client/src/lib/blog.ts` מהריפו הזה כמו שהם.
2. ב-`BlogPost.tsx`: למחוק את `const blogPosts = {...}` ואת `const blogSlugs = ...`, ולייבא `import { blogPosts, blogSlugs } from "@/lib/blog"`. ב-`Home.tsx`: למחוק את המערך `blogPosts`, ולעבור על `blogSlugs.map((slug, idx) => { const post = blogPosts[slug]; ... })`.
3. בכל העמודים, להחליף כל ניווט לפי סעיפים 1–5 למעלה. אחרי השינוי לא נשארים בתיקייה `client/src/pages` אף `setLocation`, `useLocation` או `window.open`.
4. להעתיק ל-`vite.config.ts` את שלושת ה-imports מ-`./client/src/lib`, את `vitePluginSitemap`, `resolveSiteUrl` ו-`escapeXml`, ולהוסיף את `vitePluginSitemap()` למערך `plugins`.
5. לוודא שבסביבת הבנייה מוגדר `VITE_SITE_URL` עם הכתובת המלאה של האתר באותה סביבה (למשל `https://example.com`). בלעדיו האתר נבנה, אבל בלי מפת אתר (ראו סעיף 8).

## [2026-10-30] כתובת חדשה לכפתור ה-Demo של CodeKeeper

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) השדה `demo` ברשומה `codekeeper`

**פירוט:**
הכתובת של ה-WebApp של CodeKeeper השתנתה, והכפתור עודכן אליה: `https://codekeeper-webapp.onrender.com` במקום `https://code-keeper-webapp.onrender.com` (בלי המקף בין code ל-keeper). זה הכפתור שנפתח בלשונית חדשה מהכרטיס בדף הבית ומשני המקומות בעמוד הפרויקט, ושלושתם קוראים את אותו שדה. ה-`demoLabel` לא מוגדר ברשומה, ולכן הכפתור ממשיך להיקרא "Demo". מסמך הידע של סוכן ה-AI (`docs/CodeBot_Features_Summary.md`) לא מכיל את הכתובת, ולכן לא השתנה.

**ליישום מחדש:** ב-`client/src/lib/projects.ts`, ברשומה `slug: "codekeeper"`, להחליף את הערך של `demo` ל-`https://codekeeper-webapp.onrender.com`.

## [2026-10-23] תמונה חדשה ותוכן מעודכן לפרויקט CodeKeeper

**קבצים שהשתנו:**
- `client/public/projects/codekeeper-card.jpg` — (נוסף) תמונת הכרטיס החדשה של CodeKeeper
- `client/src/lib/projects.ts` — (שונה) ברשומה `codekeeper`: `image`, `description`, `subtitle`, `fullDescription`, `features`, `challenges` ו-`mermaidDiagram`

**פירוט:**
תמונת הכרטיס של CodeKeeper הייתה קישור חתום של Manus שהפסיק לעבוד (ראו הרשומות הבאות). היא הוחלפה בתמונה חדשה שנשמרת בריפו כקובץ המקורי שהועלה, בלי המרה, ונטענת מ-`/projects/codekeeper-card.jpg`. זו הייתה התמונה האחרונה באתר שנטענה מ-Manus.

באותה הזדמנות עודכן כל התוכן של הפרויקט, כדי שיתאר את מה ש-CodeKeeper הוא היום: מקום לשמור קוד, מסמכים ופתקים, שסוכני AI מתחברים אליו דרך שרת MCP, קוראים בו וכותבים בו, ומשמשים בו לתיעוד חי של פרויקטים. הבוט והגיבוי של ריפואים נשארו בתיאור, אבל כבר לא במרכז.

- **הכרטיס בדף הבית (`description`):** "מקום לשמור קוד, מסמכים ופתקים, שסוכני AI מתחברים אליו, קוראים בו וכותבים בו. הבסיס לתיעוד חי של הפרויקט."
- **כותרת המשנה בעמוד (`subtitle`):** "קוד, מסמכים ופתקים, שהסוכן שלך קורא ומעדכן"
- **התיאור בעמוד (`fullDescription`), הפיצ'רים (10) והאתגרים הטכניים (3):** הוחלפו כולם בטקסט חדש. להעתיק אותם מהקובץ כמו שהם.
- **דיאגרמת הארכיטקטורה:** הוחלפה ב-`flowchart TB` חדש: לקוחות (טלגרם, דפדפן, סוכני AI), שלושת השירותים ב-Render (הבוט, ה-WebApp ושרת ה-MCP), MongoDB Atlas, השירותים החיצוניים (GitHub, Google Drive, Gemini, Web Push) ו-GitHub Actions וניטור (Sentry, PostHog).
- **רשימת הטכנולוגיות (`tech`), צילומי המסך, הקישורים וה-`askAi` לא השתנו.**

שתי התאמות קטנות לטקסט שנמסר:
1. **סימן כיוון בלתי נראה (RLM) שהיה בתחילת התיאור הוסר.** הפסקה כבר מוצגת עם `dir="rtl"`, ולכן "CodeKeeper" מופיע בתחילת השורה מימין גם בלעדיו. תו כזה בתוך קובץ מקור לא נראה בשום עורך, ולינטרים מסמנים אותו כחשוד.
2. **בפיצ'ר "תצוגת Markdown מלאה למסמכי .md...":** הגרשיים ההפוכים סביב `.md` הוסרו, כי הרשימה מוצגת כטקסט רגיל והם היו מופיעים כמו שהם. לפני `.md` נוסף סימן LRM, שכתוב בקוד כ-escape גלוי (`\u200E`) ולא כתו נסתר. בלעדיו, הנקודה שבין המילה העברית למילה האנגלית מקבלת את הכיוון של הפסקה ומוצגת אחרי `md` ("md."). בנוסף, הוסרה הנקודה בסוף שני פיצ'רים, כדי שכל הרשימה תהיה אחידה.

**ליישום מחדש:**
1. להעתיק כמות שהוא את `client/public/projects/codekeeper-card.jpg` מהריפו הזה.
2. ב-`client/src/lib/projects.ts`, ברשומה `slug: "codekeeper"`: להעתיק מהקובץ בריפו הזה את הערכים של `description`, `subtitle`, `fullDescription`, `challenges`, `features` ו-`mermaidDiagram` כמו שהם (כולל ה-`\u200E` כ-escape ולא כתו), ולהציב `image: "/projects/codekeeper-card.jpg"`.

## [2026-10-23] רקע חדש ל-Hero, והסרת אזור הכישורים מדף הבית

**קבצים שהשתנו:**
- `client/public/hero-bg.jpg` — (נוסף) תמונת הרקע החדשה של ה-Hero
- `client/src/pages/Home.tsx` — (שונה) רקע ה-Hero מצביע על הקובץ המקומי, אזור הכישורים (`$ cat skills.json`) נמחק, והרקעים של אזורי הבלוג וצור הקשר הוחלפו ביניהם

**פירוט:**
שני רקעים בדף הבית לא נטענו, כי היו קישורים חתומים של Manus שהמפתח שלהם הוחלף (ראו הרשומה הבאה): הרקע של ה-Hero והרקע של אזור הכישורים.

1. **Hero:** נוצרה תמונה חדשה באותו סגנון (גשם תווים בסגנון מטריקס, קווי מעגל חשמלי בורוד וטורקיז, מסגרת של מסך ישן). היא נשמרה בריפו כקובץ המקורי שהועלה, בלי המרה, ונטענת מ-`/hero-bg.jpg`. השכבה הכהה שמעליה (`bg-background/80`) וההגדרות `backgroundSize: 'cover'` ו-`backgroundPosition: 'center'` לא השתנו, ולכן התמונה מוצגת מעומעמת מאחורי חלון הטרמינל, כמו הרקע הקודם.
2. **אזור הכישורים נמחק כולו**, יחד עם הרקע השבור שלו. ההחלטה של בעל האתר: האזור הציג אחוזי שליטה בשפות ובכלים, ומרמז על התמחות בשפות עצמן, בזמן שהעבודה נעשית בפיתוח בעזרת AI. נמחקו: המערך `skills`, ה-`<section>` שמתחיל בהערה `{/* Skills Matrix Section */}`, והאייקון `Cpu` מה-import של `lucide-react`, שלא היה בשימוש בשום מקום אחר. האזור לא הופיע בתפריט או בקישור פנימי כלשהו, אז אין הפניות אליו שצריך לנקות.
3. **הרקעים המתחלפים של האזורים נשמרו.** האזורים בדף מתחלפים בין רקע כהה לרקע בגוון `bg-card/50`. אחרי המחיקה, אזור ההמלצות (בגוון) היה צמוד לאזור הבלוג (גם בגוון), ושניהם היו נראים כפס אחד. לכן לאזור הבלוג הוסר `bg-card/50`, ולאזור צור הקשר (`id="contact"`) הוא נוסף. הסדר עכשיו: Hero, אודות (גוון), פרויקטים, המלצות (גוון), בלוג, צור קשר (גוון).

**ליישום מחדש:**
1. להעתיק כמות שהוא את `client/public/hero-bg.jpg` מהריפו הזה.
2. ב-`client/src/pages/Home.tsx`, ב-`style` של ה-`<section>` של ה-Hero: `backgroundImage: "url('/hero-bg.jpg')"` במקום הכתובת של `manuscdn.com`.
3. למחוק את `const skills = [...]`, את כל ה-`<section>` של `{/* Skills Matrix Section */}` (עד ההערה `{/* Blog Section */}`), ואת `Cpu` מה-import של `lucide-react`.
4. ב-`<section>` של הבלוג: `className="py-20"` במקום `"py-20 bg-card/50"`. ב-`<section id="contact">`: `className="py-20 bg-card/50"` במקום `"py-20"`.

## [2026-10-23] תמונות הכרטיסים של 8 פרויקטים נשמרות בריפו במקום בשרתים של Manus

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) השדה `image` של 8 פרויקטים מצביע על קובץ מקומי במקום על כתובת ב-`d2xsxph8kpxj0f.cloudfront.net`
- `client/public/projects/ai-business-bot-card.webp` — (נוסף) תמונת הכרטיס של `ai-business-bot`
- `client/public/projects/myagent-card.webp` — (נוסף) תמונת הכרטיס של `myagent`
- `client/public/projects/fb-leads-scanner-card.webp` — (נוסף) תמונת הכרטיס של `fb-leads-scanner`
- `client/public/projects/leadsflow-card.webp` — (נוסף) תמונת הכרטיס של `leadsflow`
- `client/public/projects/contentflow-card.webp` — (נוסף) תמונת הכרטיס של `contentflow`
- `client/public/projects/offerflow-card.webp` — (נוסף) תמונת הכרטיס של `offerflow`
- `client/public/projects/mentoros-card.webp` — (נוסף) תמונת הכרטיס של `mentoros`
- `client/public/projects/routine-anchors-card.webp` — (נוסף) תמונת הכרטיס של `routine-anchors`

**פירוט:**
שלוש תמונות באתר הפסיקו להיטען: הכרטיס של CodeKeeper, הרקע של ה-Hero והרקע של אזור הכישורים. שלושתן היו קישורים זמניים וחתומים מתוך סשן עבודה של Manus (`private-us-east-1.manuscdn.com/sessionFile/...`), והשרת שלהם מחזיר עכשיו 403 עם `InvalidKey — Unknown Key`, כלומר מפתח החתימה הוחלף ואף קישור שנחתם בו לא ייפתח שוב. גם באתר של Manus הן מוצגות שבורות. תמונות הכרטיסים של שמונה פרויקטים אחרים עדיין נטענו, אבל גם הן ישבו באחסון של Manus (`d2xsxph8kpxj0f.cloudfront.net`), מחוץ לשליטה של הפרויקט. כדי שלא ייעלמו באותה צורה, הן הורדו לריפו כמו שהן, בלי המרה ובלי דחיסה, לפי מוסכמת השמות של `codekeeper-mcp-card.webp`: `<slug>-card.webp`. המבקר באתר רואה את אותן תמונות, באותה רזולוציה ובאותה איכות; ההבדל היחיד הוא שהדפדפן מבקש אותן מהשרת של האתר ולא מ-CloudFront.

התמונות זהות בייט-לבייט לקבצים שבאחסון של Manus: לכל אחד משמונת הקבצים, ה-MD5 של מה שהורד שווה ל-ETag שהשרת של Manus (S3) מחזיר לאותו אובייקט, והקובץ שנכתב לדיסק נקרא שוב והושווה. אחרי `pnpm build` הקבצים ב-`dist/public/projects` זהים לאלה שב-`client/public/projects`, השרת מגיש כל אחד מהם עם `Content-Type: image/webp`, ובדפדפן Chromium כל שמונת הכרטיסים נטענים מהאתר עצמו ברזולוציה המקורית.

שלוש התמונות השבורות לא טופלו בשינוי הזה, כי הקבצים שלהן כבר לא קיימים בשום מקום נגיש. ההחלפה שלהן תתועד ברשומה נפרדת.

**ליישום מחדש:**
1. להעתיק כמות שהם מהריפו הזה את שמונת הקבצים `client/public/projects/*-card.webp` שברשימה למעלה. לא לייצא ולא להמיר אותם מחדש, כדי לשמור על הקובץ המקורי.
2. ב-`client/src/lib/projects.ts`, בכל אחד משמונת הפרויקטים, להחליף את הערך של `image` בנתיב `"/projects/<slug>-card.webp"`, כאשר `<slug>` הוא ה-`slug` של אותו פרויקט. בפרויקט `mentoros` שם הקובץ הוא `mentoros-card.webp`, אף שבכתובת הישנה היה כתוב `mentorios`.
3. לא לגעת ב-`image` של `codekeeper` ושל `codekeeper-mcp`, ולא בתמונות הרקע ב-`client/src/pages/Home.tsx`.

## [2026-10-22] תיקונים במאמר בוט ה-WhatsApp בעקבות סקירת קוד

**קבצים שהשתנו:**
- `client/src/pages/BlogPost.tsx` — (שונה) ארבעה תיקונים ב-`content` של `whatsapp-bot-python-guide`

**פירוט:**
סקירה אוטומטית של ה-PR העלתה ארבע הערות על דוגמאות הקוד במאמר. כל אחת נבדקה בהרצה מול הגרסה הקודמת, ונמצאה נכונה. התיקונים מינימליים, ואותו טקסט עודכן גם בפתק המקור ב-CodeKeeper ("בוט WhatsApp כמו מוצר אמיתי — גרסה משוכתבת"), כך שהפתק והמאמר זהים.

1. **קבלת הודעות (מחזירים 200 מיד):** המשפט "גם משימת רקע מתה אם השרת נופל באמצע. בשביל זה קיימים שני הסעיפים הבאים, מניעת כפילויות ו-outbox" הוחלף. הטענה הייתה שגויה: אחרי ה-200, Meta לא שולחת שוב, ולכן מניעת הכפילויות לא תעזור, וה-outbox מגן רק על הודעות יוצאות. הנוסח החדש מסביר ש-`BackgroundTasks` הוא לא תור עמיד, ושכשאסור לאבד הודעה נכנסת שומרים אותה במסד בתוך ה-webhook לפני ה-200, `process_message` מעבד ברקע את מה שנשמר, ותהליך נפרד אוסף הודעות ממתינות או תקועות. נבדק בהרצה עם FastAPI 0.159.1: אחרי SIGKILL המשימה לא הסתיימה, ואחרי SIGTERM uvicorn חיכה לה, ולכן הניסוח מדבר על קריסה.
2. **מניעת כפילויות:** נוספה פסקה אחרי "ובסוף העיבוד, מעדכנים את הסטטוס ל-`completed`", שמבהירה ששתי הדקות הן הנחה, ושאם `process_message` עלול לרוץ יותר מזה, מרעננים את `claimed_at` במהלך העיבוד. בלי זה, worker שני לוקח הודעה שעדיין בטיפול (נבדק בהדמיה של אותה שאילתה מול SQLite).
3. **ניקוי ההקשר ביציאה מזרימה:** נוסף משפט שמסביר שהניקוי הוא עדכון שמציב `None` בשדות הטופס, כי `transition_to` רק ממזג את העדכון, ועדכון ריק לא מוחק כלום.
4. **מפסק זרם:** במצב HALF_OPEN כל הקריאות עברו לספק, אף שהטקסט אומר "בקשה אחת" (בהרצה: 50 מתוך 50). שגיאה קבועה או ביטול של בקשת הבדיקה השאירו את המפסק ב-HALF_OPEN. ב-`execute` נוספו: חסימה של קריאות נוספות כשהמצב HALF_OPEN, טיפול ב-`PermanentSendError` שקורא ל-`_record_success()` (הספק ענה), וענף `except BaseException` שמחזיר בדיקה שנקטעה ל-OPEN דרך `_record_failure()`. ה-docstring של HALF_OPEN עודכן, ונוספה אחרי הקוד פסקה שמסבירה את ההתנהגות. בהרצה: רק בקשה אחת מגיעה לספק, וכל תוצאה של הבדיקה מכריעה את המצב. ההתנהגות ב-CLOSED לא השתנתה: שגיאות קבועות עדיין לא פותחות את המפסק.

**ליישום מחדש:** להעתיק כמות שהוא את ה-`content` המעודכן של `"whatsapp-bot-python-guide"` מ-`client/src/pages/BlogPost.tsx` בריפו הזה (או מהפתק המעודכן, בלי שורות הכותרת והתאריך), עם כללי ה-escape שבסעיף הקודם.

## [2026-10-22] שכתוב המאמר "איך לבנות בוט WhatsApp שעובד כמו מוצר אמיתי"

**קבצים שהשתנו:**
- `client/src/pages/BlogPost.tsx` — (שונה) הוחלף ה-`content` של `whatsapp-bot-python-guide`
- `client/src/pages/Home.tsx` — (שונה) עודכן התקציר של הכרטיס `whatsapp-bot-python-guide` בדף הבית

**פירוט:**
גוף המאמר הוחלף במלואו בגרסה משוכתבת. הכותרת והתאריך (`14-03-2026`) לא השתנו. כמו בשכתוב שני המאמרים הקודמים, השפה פשוטה יותר ועם פחות ז'רגון באנגלית (למשל "מכונת המצבים" במקום State Machine, "מפסק זרם" במקום Circuit Breaker), ודוגמאות הקוד תוקנו.

מה השתנה בתוכן, לפי סעיפים:
- פתיחה: שורת הציטוט נשארה כמעט כמו שהיא (פסיק במקום קו מפריד, ו"וב-FastAPI"), והפסקה שאחריה נכתבה מחדש ומפרטת את הקשיים: הודעות כפולות, ספק שנופל, בקשות מקבילות וקלט לא צפוי.
- 1. קבלת הודעות: ה-webhook קורא את הבתים הגולמיים (`request.body()`), מאמת חתימה ומחזיר 403 לפני הפענוח (`json.loads(body)`). ההסבר על `BackgroundTasks` מול `asyncio.create_task` נוסח מחדש (משימה בלי הפניה עלולה להימחק, ושגיאה בה מופיעה רק כאזהרה מאוחרת), ונוסף שגם משימת רקע מתה אם השרת נופל. מניעת הכפילויות (`try_acquire_message`) משתמשת בעמודה `claimed_at`, ולוקחת הודעה תקועה בעדכון מותנה אחד (`update(...).where(... claimed_at < stale_before)` ובדיקת `rowcount == 1`) במקום "קריאה ואז החלטה", כדי ששני workers לא יעבדו את אותה הודעה. נוסף הסבר שהחתימה מחושבת על הבתים הגולמיים.
- 2. מכונת המצבים: `transition_to` רושם אזהרה בלוג כשמעבר נדחה. בלוקי הקוד של `get_or_create_session` ושל ה-dispatch הוסרו, ובמקומם הסבר במילים על שלושת הפלטים של handler ועל ניקוי ההקשר. פונקציית ההגנה נקראת `is_in_multi_step_flow` ומשתמשת ב-`startswith` עם tuple.
- 3. שליחת הודעות: הממשק `BaseWhatsAppProvider` מקוצר (גופי `...`). `send_with_retry` מטפל גם ב-`httpx.TransportError` (ניתוק ו-timeout), זורק `PermanentSendError` על שגיאה קבועה, לא ממתין אחרי הניסיון האחרון, וזורק `TemporarySendError` כשכל הניסיונות נכשלו (בגרסה הקודמת הלולאה הסתיימה בלי שגיאה). נוספה רשימה של שלוש נקודות שקל לפספס, כולל "timeout לא אומר שההודעה לא נשלחה". מפסק הזרם סופר רק `TemporarySendError` ולא כל שגיאה, והקוד של `get_instance` הוסר.
- 4. Outbox: מקוצר, `calculate_backoff` בלי קו תחתון בתחילת השם, ונוסף משפט סיכום: אם הפעולה לא נשמרה, גם ההודעה לא קיימת.
- 5. נעילת שורה: `claim_item` מחלץ את השורה עם `result.scalar_one()` (בגרסה הקודמת תוצאת `execute` שימשה ישירות כאילו היא הפריט). ההסבר על `joinedload` עם `with_for_update` תוקן: PostgreSQL לא נועל את הצד שיכול להיות ריק ב-`LEFT OUTER JOIN`.
- 6. אבטחה: `TextSanitizer` ו-`check_for_injection` הוסרו. במקומם הנחיה: להגביל אורך, להסיר תווי null, לעשות escape בזמן ההצגה, ולהסתמך על שאילתות עם פרמטרים. נוסף סעיף "מה לא לעשות" נגד סריקת הטקסט אחרי מחרוזות "חשודות", עם הדוגמה של חומת האש של Render. סעיף הגבלת הקצב נכתב מחדש בלי קוד: אזהרה שמגבלה נוקשה לפי IP עלולה לחסום את השרתים של Meta, ואימות החתימה הוא ההגנה העיקרית.
- 7. מעקב אחרי בקשה (לשעבר Middleware Stack): רוב הערות הקוד הוסרו (נשארה רק "עם מיסוך מספרים"), ודוגמת הלוג מסומנת עכשיו כ-`json` ולא כ-`python`.
- 8. כפתורים ותצוגה: הקוד של `MessageResponse` הוסר, וההסבר על `html.escape` בכפתורים נכתב במילים. מ-`convert_html_to_whatsapp` הוסרה השורה של `<code>`.
- 9. ניתוב לפי תפקיד: הדוגמה הנכונה היא מילון `HANDLERS` עם `HANDLERS.get(user.role)` ורישום של תפקיד לא מוכר, במקום שרשרת `if/elif`.
- 10. הכותרת היא "אפס הוא לא 'אין ערך'", והתוכן כמעט זהה.
- הסיכום "10 עקרונות" הוחלף ב"בשורה התחתונה" עם שלושה כללים. השורה הנטויה בסוף נשארה.
- בין כל הכותרות, הפסקאות ובלוקי הקוד יש עכשיו שורות ריקות (בגרסה הקודמת כמעט לא היו).
- התקציר בדף הבית הוא העתק של שורת הפתיחה, ולכן עודכן אליה: "הלקחים, הדפוסים והמלכודות מבניית בוט WhatsApp שרץ בפרודקשן, עם דוגמאות קוד ב-Python וב-FastAPI."

**ליישום מחדש:**
1. ב-`client/src/pages/BlogPost.tsx`, באובייקט `blogPosts`: להחליף את כל ערך ה-`content` של `"whatsapp-bot-python-guide"` בטקסט החדש, ולהעתיק אותו כמות שהוא מאותו קובץ בריפו הזה. מקור הטקסט הוא הפתק "בוט WhatsApp כמו מוצר אמיתי — גרסה משוכתבת" בלוח "ארכיון" ב-CodeKeeper, בלי שורת הכותרת ושורת התאריך שבראשו (הן מוצגות מהשדות `title` ו-`date`). אין בו תחביר שהבלוג לא תומך בו, ולכן הוא מועתק בלי שינוי.
2. כללי escape בתוך ה-template literal: כל `\` נכתב `\\` (למשל `r"📦\\s*(\\d+)\\."`), כל backtick נכתב `` \` ``, וכל `${` נכתב `\${`.
3. ב-`client/src/pages/Home.tsx`, במערך `blogPosts`, לעדכן את `excerpt` של הפריט עם `slug: "whatsapp-bot-python-guide"` לערך שלמעלה.

**אימות:** ה-`content` הוערך כ-JavaScript והושווה לטקסט הפתק: זהה תו-בתו (גם ה-sha256 של ההעתקה תואם לפתק). ב-Chromium דרך Playwright מול build פרודקשן: 11 כותרות ראשיות, 16 משניות ו-21 בלוקי קוד גלויים, כמו בפתק. כל 9 ההדגשות מוצגות כהדגשה ולא ככוכביות, ה-regex בקוד נשאר עם הלוכסנים, וכפתור "העתק את כל המאמר" מעתיק בדיוק את הכותרת, התאריך והטקסט החדש. אין שגיאות בעמוד. ארבעת המאמרים האחרים לא השתנו.

## [2026-10-12] סוכן ה-AI של CodeKeeper MCP מייחס את ההחלטות לאמיר, ולא מדבר כחלק מהצוות

**קבצים שהשתנו:**
- `server/agents.ts` — (שונה) כלל "החשיבה השורשית" בהנחיית המערכת של `codekeeper-mcp` נוסח מחדש והועבר לראש הסעיף "כללי מענה"

**פירוט:**
אחרי הדיפלוי, סוכן ה-MCP ענה כאילו הוא חלק מהצוות ("גילינו", "עטפנו", "השתמשנו"). הסיבה: מסמך הידע (`docs/MCP-Knowledge-Base.md`) כתוב כולו בסביל ("התגלתה", "תוקן", 23 פעמים כל אחד) ולא מזכיר את אמיר אף פעם, כך שהמודל היה צריך להחליט בעצמו מי עשה, ובחר "אנחנו". הסוכן של CodeKeeper לא נתקל בזה, כי הכלל המקביל אצלו נותן דוגמאות בגוף שלישי ("אמיר השתמש ב-Redis כדי...").

הכלל עכשיו אומר במפורש למה אמיר בחר בכל החלטה או תיקון, נותן שתי דוגמאות בגוף שלישי מתוך המסמך, ומסביר שהמסמך כתוב בלי לציין מי עשה ושיש לדבר על אמיר בגוף שלישי. הוא גם הועבר מהמקום הרביעי לראשון בסעיף "כללי מענה". שאר ההנחיה, ההנחיה של CodeKeeper וקוד השרת לא השתנו.

**ליישום מחדש:** ב-`server/agents.ts`, בתוך `buildPrompt` של `"codekeeper-mcp"`, למחוק את השורה שמתחילה ב-`* הדגש את החשיבה ה"שורשית"` ולהכניס מיד אחרי השורה `## כללי מענה` את השורה הבאה (שורה אחת):

`* הדגש את החשיבה ה"שורשית": כשאתה מתאר החלטה או תיקון, תסביר למה אמיר בחר בהם — איזו בעיה הם פותרים ואיך הבעיה התגלתה. למשל, "אמיר העביר את הכתיבות לתור עם עובד יחיד במקום מנעול, כי מדידה הראתה שמנעול מונע שתי כתיבות בו-זמנית אבל לא שומר על הסדר שבו הן נשלחו", או "אמיר שם את הטלמטריה מאחורי רשימת היתר סגורה, כדי שהתוכן הפרטי של המשתמשים — קבצים ופתקים — לא יגיע לשרת המדידה". המסמך כותב את זה ליד כל החלטה וכל לקח, וזה החלק שהכי מעניין את מי ששואל. המסמך כתוב בלי לציין מי עשה, אבל כל ההחלטות והתיקונים בו הם של אמיר: דבר עליו בגוף שלישי, ולא בגוף ראשון רבים ("גילינו", "תיקנו") — אתה מציג את העבודה שלו, ואינך חלק מהצוות.`

שתי הדוגמאות נלקחו מהמסמך: הראשונה מלקח 4.5 (תור כתיבה עם עובד אחד, ולא מנעול) והשנייה מסעיפים 3.10 ו-4.14 (טלמטריה מאחורי רשימת היתר).

**אימות:** השרת הורץ מול שרת דמה שמתחזה ל-API של Anthropic ורושם כל בקשה. ההנחיה שנשלחה ל-`codekeeper-mcp` שווה בדיוק להנחיה הקודמת אחרי שני השינויים בלבד (מחיקת השורה הישנה והכנסת החדשה מיד אחרי "## כללי מענה"): הכלל מופיע פעם אחת, הוא הראשון בסעיף, וההנחיה עדיין מסתיימת בתוכן המסמך. ההנחיה של `codekeeper` זהה תו-בתו לקודמת. **לא אומת:** איך Gemini או Claude עונים בפועל עם ההנחיה החדשה, כלומר שהגוף הראשון רבים אכן נעלם מהתשובות. זה נבדק רק בשאלות אמיתיות אחרי הדיפלוי.

## [2026-10-12] פרויקט חדש CodeKeeper MCP עם סוכן AI משלו, וסוכני ה-AI הפכו לסוכן נפרד לכל פרויקט

**קבצים שהשתנו:**
- `server/agents.ts` — (נוסף) רשימת סוכני ה-AI לפי slug של פרויקט: קובץ מסמך הידע והנחיית המערכת של כל סוכן, וטעינה שלהם בעליית השרת
- `server/ai.ts` — (שונה) הנחיית המערכת עוברת בכל קריאה ל-`reply` במקום פעם אחת ביצירת הספק
- `server/index.ts` — (שונה) `/api/ask-ai` מקבל שדה `project` ועונה עם הסוכן של אותו פרויקט; ההנחיה של CodeKeeper עברה ל-`server/agents.ts`
- `client/src/lib/projects.ts` — (שונה) שדה אופציונלי `askAi` לפרויקט, `askAi` ל-CodeKeeper, והפרויקט החדש `codekeeper-mcp` מיד אחרי CodeKeeper
- `client/src/App.tsx` — (שונה) הנתיב `/project/codekeeper/ask-ai` הוחלף בנתיב כללי `/project/:slug/ask-ai`
- `client/src/pages/AskAI.tsx` — (שונה) עמוד הצ'אט כללי: הטקסטים, הכותרת והקישור חזרה נלקחים מהפרויקט
- `client/src/pages/Home.tsx`, `client/src/pages/ProjectPage.tsx` — (שונה) כפתורי Ask AI מופיעים בכל פרויקט שיש לו `askAi`, במקום רק ב-`codekeeper`
- `docs/MCP-Knowledge-Base.md` — (נוסף) מסמך בסיס הידע של שרת ה-MCP (הגרסה `MCP-Knowledge-Base-v2.md` מ-CodeKeeper)
- `client/public/projects/codekeeper-mcp-card.webp` — (נוסף) תמונת הכרטיס של הפרויקט בדף הבית
- `client/public/projects/Screenshot_20261012_185327_Chrome.jpg` — (נוסף) צילום המסך בעמוד הפרויקט
- `client/public/projects/4f6f65e0-c650-11f1-b097-a5c9a948a249.png` — (נמחק) המקור של תמונת הכרטיס, שהומר ל-WebP

**פירוט:**
נוסף לפורטפוליו פרויקט חדש, CodeKeeper MCP (שרת ה-MCP שדרכו סוכני AI כמו Claude מתחברים לחשבון ב-CodeKeeper), עם עמוד פרויקט רגיל ועם עמוד Ask AI משלו בכתובת `/project/codekeeper-mcp/ask-ai`, שבו סוכן AI עונה למבקרים מתוך מסמך בסיס ידע נפרד. כדי לא לשכפל את כל מנגנון הצ'אט, הסוכן הפך ממנגנון שכתוב עבור CodeKeeper בלבד למנגנון אחד שמשרת כל פרויקט שיש לו סוכן: בשרת יש טבלה של פרויקט ← מסמך ידע + הנחיית מערכת, ובצד הדפדפן יש שדה `askAi` בפרויקט. הוספת סוכן לפרויקט שלישי היא עכשיו רשומה אחת בכל אחד משני המקומות, בלי קוד חדש.

מה המבקר רואה:
- בדף הבית: כרטיס CodeKeeper MCP מיד אחרי CodeKeeper, עם כפתור "Ask AI about CodeKeeper MCP". לכרטיס של CodeKeeper יש את אותו כפתור כמו קודם.
- בעמוד הפרויקט: הכפתורים Docs (עמוד התיעוד של שרת ה-MCP), Code (ה-README של `mcp_server` בריפו CodeBot) ו-Ask AI, 6 פיצ'רים, 5 אתגרים, צילום מסך ודיאגרמת ארכיטקטורה.
- בעמוד הצ'אט: פתיחה, שאלות לדוגמה ותיבת הקלדה שמתאימות לפרויקט. בעמוד של CodeKeeper כל הטקסטים זהים לקודם.

שינויי התנהגות בשרת:
1. **מסמך ידע חסר משבית את הסוכן במקום לתת לו לענות בלי ידע.** עד עכשיו, אם `docs/CodeBot_Features_Summary.md` לא נקרא, השרת כתב אזהרה בלוג והסוכן המשיך לענות עם הנחיה שבסופה מסמך ריק, כלומר המודל ענה מהידע הכללי שלו והמציא פרטים על הפרויקט. עכשיו סוכן שהמסמך שלו לא נקרא (או ריק) לא נטען: בלוג העלייה נכתבת שגיאה עם הנתיב, בקשות אליו מקבלות 500 `{"error":"AI agent for this project is not configured"}` בלי לפנות למודל, ושאר הסוכנים ממשיכים לעבוד.
2. **השדה `project` חובה בבקשה ל-`/api/ask-ai`.** בלי מחרוזת לא ריקה מתקבל 400 `Project is required`, ו-slug שאין לו סוכן מקבל 404 `Unknown project`. הבדיקה נעשית מול רשימת הסוכנים עם `hasOwnProperty` ו-`Map`, כך שערכים כמו `__proto__` או `constructor` מקבלים 404 ולא נופלים לשגיאה. לשונית שנשארה פתוחה על הגרסה הקודמת של האתר (בלי השדה) תקבל את הודעת השגיאה הרגילה של הצ'אט עד רענון.
3. שורת הלוג בעלייה מציינת גם אילו סוכנים נטענו, למשל `AI agent: claude (model: claude-opus-5-5), projects: codekeeper, codekeeper-mcp`.

הנחיית המערכת של CodeKeeper לא השתנתה: היא נבנית עכשיו מחלקים ב-`server/agents.ts` (כללי הסגנון וכללי השפה והאורך משותפים לשני הסוכנים ונכתבים פעם אחת), אבל הטקסט שנשלח למודל זהה תו-בתו לטקסט הקודם. ההנחיה של CodeKeeper MCP נכתבה בשבילו: היא מזהה שני סוגי מבקרים (מגייסים ולקוחות, ומפתחים שבונים שרת MCP משלהם, שלהם הסוכן מצביע רק על הלקחים שרלוונטיים לפרויקט שלהם), מורה לענות מתוך המסמך בלבד ולא להשלים מהזיכרון, לציין לאיזה תאריך נכון כל מספר שמצוטט, להפנות לסוכן של CodeKeeper בשאלות על הבוט והאתר, ולצרף פעם אחת בשיחה את הקישור לתיעוד המלא של שרת ה-MCP. ה-prompt caching ממשיך לעבוד כמו קודם, ולכל פרויקט נשמרת רשומת cache נפרדת כי ההנחיות שונות כבר מתחילתן.

תמונת הכרטיס הועלתה כ-PNG בגודל 2.9MB, פי 11 עד 17 מתמונות הכרטיס של שאר הפרויקטים (170 עד 265KB, WebP). היא הומרה ל-WebP באיכות 90 באותה רזולוציה (2560×1440), ומשקלה 218KB.

**ליישום מחדש:**
1. להעתיק כמות שהם מהריפו הזה את `server/agents.ts`, `docs/MCP-Knowledge-Base.md`, `client/public/projects/codekeeper-mcp-card.webp` ו-`client/public/projects/Screenshot_20261012_185327_Chrome.jpg`.
2. ב-`server/ai.ts`: `createAiProvider()` בלי פרמטר, ו-`reply(systemPrompt, history, message)` במקום `reply(history, message)`. ב-Claude ההנחיה נכנסת ל-`system` (עם אותו `cache_control`), וב-Gemini ל-`systemInstruction`. שאר הקריאה ל-API לא השתנתה.
3. ב-`server/index.ts`: למחוק את טעינת `CodeBot_Features_Summary.md` ואת `SYSTEM_PROMPT` (ואת ה-import של `fs` שנשאר בלי שימוש), ובמקומם `const agents = loadAgents(path.resolve(__dirname, "..", "docs"));` ו-`createAiProvider()` בלי ארגומנט. בנקודת הקצה, אחרי בדיקת הספק ולפני בדיקת `message`: לקרוא את `project` מהגוף, להחזיר 400 אם אינו מחרוזת לא ריקה, 404 אם `isKnownAgent(project)` שקרי, ו-500 אם `agents.get(project)` ריק. הקריאה למודל היא `aiProvider.reply(agent.systemPrompt, validatedHistory, message)`. שאר ההגבלות (rate limit, אורך הודעה, 20 הודעות היסטוריה) לא השתנו.
4. ב-`client/src/lib/projects.ts`: להוסיף את הממשק `AskAiConfig` (`intro: { before, highlight, after }` ו-`suggestions`) ואת השדה `askAi?: AskAiConfig` ל-`ProjectData`, להוסיף `askAi` לפרויקט `codekeeper` עם הטקסטים שהיו כתובים קודם ב-`AskAI.tsx`, ולהוסיף אחריו את הפרויקט `codekeeper-mcp` (להעתיק את כל הרשומה מהקובץ, כולל הדיאגרמה). התיעוד של השדה `image` עודכן: הוא יכול להיות גם נתיב מקומי מתוך `client/public`.
5. ב-`client/src/App.tsx`: `<Route path={"/project/:slug/ask-ai"}>`, לפני `/project/:slug`.
6. ב-`client/src/pages/AskAI.tsx`: הקומפוננטה הראשית קוראת את ה-slug עם `useParams`, מחזירה `<NotFound />` לפרויקט שאין לו `askAi`, ואחרת מרנדרת `<AskAIChat key={project.slug} project={project} askAi={project.askAi} />`, שבה נמצא כל הקוד הקודם של העמוד. ה-`key` חשוב: בלעדיו מעבר ישיר בין עמודי צ'אט של שני פרויקטים משאיר את השיחה הקודמת ושולח אותה כהיסטוריה לסוכן השני. הטקסטים: `Back to {title}`, `AI Agent — {title}`, הפתיחה מ-`askAi.intro`, השאלות מ-`askAi.suggestions`, ה-placeholder `שאלו אותי על {title}...`, והבקשה שולחת גם `project: project.slug`.
7. ב-`Home.tsx` וב-`ProjectPage.tsx`: להחליף את `project.slug === "codekeeper"` ב-`project.askAi`, את הניווט ב-`` `/project/${project.slug}/ask-ai` ``, ואת "Ask AI about CodeKeeper" ב-`Ask AI about {project.title}`.

**אימות:** שני שרתים, אחד מה-build של הקוד הקודם ואחד מה-build החדש, רצו מול שרת דמה מקומי שמתחזה ל-API של Anthropic (דרך `ANTHROPIC_BASE_URL`) ורושם כל בקשה. נבדקו:
- **הנחיית CodeKeeper:** זהה תו-בתו בין הישן לחדש (96,014 תווים).
- **הנחיית ה-MCP:** מסתיימת בדיוק בתוכן `docs/MCP-Knowledge-Base.md`.
- **ההיסטוריה:** נשלחת בסדר הנכון.
- **שגיאות:** כל מקרי השגיאה של `project` נענו בקוד הצפוי ולא הגיעו לשרת הדמה.
- **מסמך חסר:** השרת החדש החזיר 500 בלי לפנות למודל, ו-CodeKeeper המשיך לענות. בבקרה על הקוד הישן, מסמך חסר החזיר 200 עם הנחיה שבסופה מסמך ריק.

בדפדפן (Chromium דרך Playwright) עברו 24 בדיקות:
- **דף הבית:** הכרטיס במקום הנכון, התמונה נטענה, והכפתורים קיימים. בבקרה, בשרת הישן יש כפתור Ask AI אחד.
- **עמוד הפרויקט:** הדיאגרמה מרונדרת כ-SVG עם תוויות הצמתים, צילום המסך נטען, והכפתורים פותחים את הקישורים הנכונים.
- **עמודי הצ'אט:** שתי שאלות בכל אחד, כשהבקשה נושאת את ה-`project` הנכון והתשובה נבנתה מההנחיה הנכונה. הטקסטים בעמוד של CodeKeeper זהים לשרת הישן.
- **פרויקט בלי `askAi`:** מקבל 404.

את בדיקת המעבר בין שני עמודי הצ'אט הרצתי גם על build בלי ה-`key`, והיא נכשלה: השאלה על CodeKeeper הופיעה בצ'אט של ה-MCP. מה שלא נבדק: קריאה אמיתית ל-API של Anthropic עם ההנחיה החדשה, כלומר איכות התשובות של סוכן ה-MCP.

## [2026-10-12] תמיכה ב-Claude בסוכן ה-AI של CodeKeeper, עם בחירת ספק ומודל דרך משתני סביבה

**קבצים שהשתנו:**
- `server/ai.ts` — (נוסף) מודול ספקי ה-AI: בחירת ספק לפי משתני סביבה, וספק Claude וספק Gemini מאחורי ממשק אחד
- `server/index.ts` — (שונה) נקודת הקצה `/api/ask-ai` עובדת מול הספק שנבחר במקום לקרוא ל-Gemini ישירות
- `package.json`, `pnpm-lock.yaml` — (שונה) נוספה התלות `@anthropic-ai/sdk` בגרסה `^0.133.0`

**פירוט:**
סוכן ה-AI שעונה על שאלות לגבי CodeKeeper (`/project/codekeeper/ask-ai`) עבד עד עכשיו רק מול Gemini, עם מודל שהיה כתוב קבוע בקוד. עכשיו הוא יכול לעבוד גם מול Claude של Anthropic, והספק והמודל נבחרים דרך משתני סביבה בלי לשנות קוד. הפרונט (`client/src/pages/AskAI.tsx`) לא השתנה: החוזה של נקודת הקצה נשאר זהה (נכנסים `message` ו-`history`, יוצא `{ response }`).

משתני הסביבה:

| משתנה | משמעות | ברירת מחדל |
|---|---|---|
| `AI_PROVIDER` | `claude` או `gemini` (לא רגיש לאותיות גדולות). ערך אחר משבית את הסוכן עם אזהרה בלוג | כשלא מוגדר: `claude` אם `ANTHROPIC_API_KEY` מוגדר, אחרת `gemini` אם `GEMINI_API_KEY` מוגדר |
| `ANTHROPIC_API_KEY` | מפתח ה-API של Anthropic | — |
| `ANTHROPIC_MODEL` | מזהה מודל Claude, למשל `claude-sonnet-5-5` או `claude-haiku-5-5` | `claude-opus-5-5` |
| `GEMINI_API_KEY` | מפתח ה-API של Gemini (קיים מקודם) | — |
| `GEMINI_MODEL` | מזהה מודל Gemini | `gemini-2.5-flash` (המודל שהיה קבוע בקוד) |

ערך ריק או רווחים בלבד נחשב כאילו המשתנה לא הוגדר. ספק שנבחר במפורש בלי המפתח שלו לא עובר בשקט לספק השני: הסוכן מושבת (תשובת 500 `AI service not configured`, כמו קודם כשלא היה מפתח) ונכתבת אזהרה בלוג. בעליית השרת נרשמת שורה שאומרת איזה ספק ואיזה מודל פעילים, למשל `AI agent: claude (model: claude-opus-5-5)`. שימו לב: כש-`AI_PROVIDER` לא מוגדר יש עדיפות ל-Claude, ולכן הוספת `ANTHROPIC_API_KEY` לבדה מעבירה את הסוכן ל-Claude. כדי להישאר על Gemini גם כשהמפתח קיים, מגדירים `AI_PROVIDER=gemini`.

מה עושה ספק Claude (`createClaudeProvider` ב-`server/ai.ts`):
1. לקוח אחד שנבנה בעליית השרת: `new Anthropic({ apiKey, timeout: 60_000, maxRetries: 1 })`. ה-timeout המפורש חשוב: ברירת המחדל של ה-SDK היא 10 דקות לכל ניסיון ועוד 2 ניסיונות חוזרים, והפרונט מחכה בלי timeout משלו, כך שבקשה תקועה הייתה משאירה את המבקר מול ספינר. עכשיו המקסימום הוא כשתי דקות, ואז מוצגת הודעת השגיאה הרגילה.
2. קריאה ל-`client.beta.messages.create` עם: `model` מהמשתנה; `max_tokens: 16000` (התקרה כוללת גם את טוקני החשיבה של המודל); `system` כמערך של בלוק טקסט אחד (ה-`SYSTEM_PROMPT` הקיים) עם `cache_control: { type: "ephemeral" }`; `cache_control: { type: "ephemeral" }` גם ברמת הבקשה; `messages` = ההיסטוריה המאומתת ואחריה ההודעה החדשה בתפקיד `user`; ו-`betas: ["server-side-fallback-2026-07-01"]` יחד עם `fallbacks: "default"`.
3. למה prompt caching: הנחיית המערכת כוללת את כל מסמך הידע (`docs/CodeBot_Features_Summary.md`, כ-96 אלף תווים), והיא זהה בכל בקשה. נקודת cache בסוף הנחיית המערכת חוסכת את רוב עלות הקלט, גם בין מבקרים שונים שמגיעים בטווח של 5 דקות, והנקודה ברמת הבקשה מכסה את השיחה שהולכת ומתארכת. השילוב של השתיים מותר לפי התיעוד של Anthropic.
4. למה `fallbacks: "default"`: אם מסווג הבטיחות של המודל מסרב (למשל זיהוי שגוי של שאלה טכנית כסיכון סייבר), ה-API מריץ את אותה בקשה על המודל החלופי שמומלץ לקטגוריית הסירוב, בתוך אותה קריאה. לפי התיעוד זה נתמך ב-Opus וב-Fable מדור 5 וב-Sonnet 5.5, וב-Haiku 5.5 הסירוב פשוט נשאר. מודלים מדור 4.x לא מוזכרים בתיעוד ולא נבדקו.
5. עיבוד התשובה: `stop_reason` של `refusal` נזרק כשגיאה (המבקר מקבל את הודעת השגיאה הרגילה). מהתוכן נלקחים רק בלוקים מסוג `text`, כלומר בלוקי `thinking` ו-`fallback` מסוננים. תשובה בלי טקסט נזרקת כשגיאה. תשובה שנקטעה (`max_tokens` או `model_context_window_exceeded`) מוחזרת עם הסימון `*(התשובה נקטעה)*` בסופה, ונכתבת אזהרה בלוג.

ספק Gemini (`createGeminiProvider`): זה הקוד שהיה ב-`server/index.ts` (`ai.chats.create` עם `history` ו-`systemInstruction`, ואז `chat.sendMessage`), עם שני הבדלים: המודל נלקח מ-`GEMINI_MODEL`, ותשובה בלי טקסט נזרקת כשגיאה במקום להחזיר `{ response: "" }`. קודם המבקר היה מקבל במקרה כזה בועת תשובה ריקה, כאילו הכל תקין.

**ליישום מחדש:**
1. להתקין: `pnpm add @anthropic-ai/sdk@^0.133.0`.
2. ליצור את `server/ai.ts` ולהעתיק אותו כמות שהוא מהריפו הזה. מה שיש בו: ממשק `ChatTurn` (`role: "user" | "assistant"`, `content: string`); ממשק `AiProvider` (`name`, `model`, ו-`reply(history, message): Promise<string>` שזורק בכל כשל); הפונקציה `createAiProvider(systemPrompt)` שמממשת את טבלת משתני הסביבה למעלה ועטופה ב-try/catch שמחזיר `null`, כדי שכשל באתחול לא יפיל את עליית השרת; והפונקציות `createClaudeProvider` ו-`createGeminiProvider` כמתואר למעלה.
3. ב-`server/index.ts`: להחליף את ה-import של `GoogleGenAI` ב-`import { createAiProvider, type ChatTurn } from "./ai";`. להחליף את אתחול `GoogleGenAI` ב-`const aiProvider = createAiProvider(SYSTEM_PROMPT);` ואחריו שורת לוג של הספק והמודל. בנקודת הקצה: לבדוק `if (!aiProvider)` במקום `if (!ai)`, לתת ל-`validatedHistory` ול-type guard של הסינון את הטיפוס `ChatTurn`, ולהחליף את כל בניית השיחה מול Gemini בשורה `const response = await aiProvider.reply(validatedHistory, message);`. בלוג השגיאה לציין את שם הספק. ההגבלות הקיימות (אורך הודעה, 20 הודעות היסטוריה, rate limit) לא השתנו.
4. בסביבת הריצה (Render): להוסיף `ANTHROPIC_API_KEY`, ואם רוצים מודל אחר מברירת המחדל גם `ANTHROPIC_MODEL`.

**אימות:** אין בסביבת הפיתוח מפתח Anthropic, ולכן ספק Claude נבדק מול שרת דמה מקומי שמתחזה ל-API של Anthropic (דרך `ANTHROPIC_BASE_URL`) ורושם כל בקשה, על build פרודקשן של השרת. נבדק שהבקשה שיוצאת נושאת את המודל ממשתנה הסביבה (ו-`claude-opus-5-5` כשהוא לא מוגדר או ריק), את המפתח בכותרת `x-api-key`, את הכותרת `anthropic-beta: server-side-fallback-2026-07-01`, את `fallbacks: "default"`, את שתי נקודות ה-cache ואת ההיסטוריה בסדר הנכון. נבדקו התרחישים: תשובה רגילה (בלוק `thinking` מסונן), נפילה למודל חלופי (200 עם הטקסט של המודל החלופי), סירוב (502), תשובה ריקה (502), חיתוך (200 עם הסימון), שגיאת 400 (502, והמפתח לא מופיע בלוג), שרת שלא עונה (הבקשה נחתכת אחרי 60 שניות, ניסיון חוזר אחד, ואז 502), ובחירת ספק (`AI_PROVIDER=Gemini` גובר על מפתח Anthropic קיים, `AI_PROVIDER=claude` בלי מפתח ו-`AI_PROVIDER=openai` משביתים עם אזהרה). בדפדפן (Chromium דרך Playwright) נשאלו שתי שאלות בעמוד הצ'אט: שתי התשובות הוצגו, והבקשה השנייה נשאה את השאלה והתשובה הראשונות כהיסטוריה. ספק Gemini נבדק מול ה-API האמיתי: עם המודל ברירת המחדל התקבלה תשובה תקינה, ועם `GEMINI_MODEL` לא קיים גוגל החזיר 404 שנוקב בשם המודל, כלומר הערך מהמשתנה באמת נשלח. מה שלא נבדק: קריאה אמיתית ל-API של Anthropic, ובפרט שה-API מקבל את `fallbacks: "default"` ואת נקודות ה-cache ושה-cache אכן נקרא בפועל (`usage.cache_read_input_tokens`).

## [2026-10-10] שכתוב שני מאמרים בבלוג: "12 מלכודות בצ'אטבוט AI" ו"סורק אתרים עם התראות טלגרם"

**קבצים שהשתנו:**
- `client/src/pages/BlogPost.tsx` — (שונה) הוחלף ה-`content` של `chatbot-ai-antipatterns` ושל `web-scraper-telegram-alerts`, והכותרת של `chatbot-ai-antipatterns` עודכנה
- `client/src/pages/Home.tsx` — (שונה) עודכנו הכותרת והתקציר של הכרטיס `chatbot-ai-antipatterns` בדף הבית

**פירוט:**
שני המאמרים הוחלפו במלואם בגרסה משוכתבת. מה שמשותף לשתי הגרסאות: שפה פשוטה יותר עם פחות ז'רגון באנגלית (למשל "סינון כפילויות" במקום dedup), בלי סיפורי מקרה עם מספרים שאי אפשר לגבות (כמו "המשתמש ה-127 חסם את הבוט" או "30 התראות ביום"), ותיקונים בדוגמאות הקוד.

מאמר הצ'אטבוט (`chatbot-ai-antipatterns`):
- כותרת חדשה: "12 מלכודות בבניית צ'אטבוט AI לפרודקשן" (במקום "12 מלכודות שלמדתי בדרך הקשה מבניית צ'אטבוט AI בפרודקשן"). התאריך לא השתנה (`05-05-2026`).
- פתיחה חדשה: המאמר מוצג כ-12 כללים מתוך מדריך הפיתוח של הבוט, ולא כרשימת באגים שקרו בפרודקשן. הציטוט שבראש המאמר והשורה הנטויה שבסופו הוסרו.
- שינויים בקוד ובכללים: `logger.exception` במקום `logger.error` (שומר traceback) במלכודות 1 ו-6. במלכודת 2 הכלל ממליץ לשים את בדיקת המגבלה בתוך הפונקציה שקוראת ל-LLM. במלכודת 3 הוסרה הטענה המשפטית על חוק הפרטיות, והכלל מנוסח כ"אם בחרתם בהסכמה כבסיס לשמירת המידע". במלכודת 7 הוסר הטיפ על טסט סנכרון ונוסף אזכור של Structured Outputs (`json_schema` עם `strict`). במלכודת 8 ה-callback רושם את השגיאה עם `exc_info`. במלכודת 10 ה-helper הוא `_pending_conditions`, שמחזיר tuple של תנאים שמשמש גם את `select(Message)` וגם את `select(func.count())`. במלכודת 11 הטענה ש-Twilio "קוצץ בשקט" הוחלפה בניסוח זהיר יותר ("לא תגיע למשתמש כמו שהיא").
- תקציר חדש בדף הבית: "12 כללים ממדריך הפיתוח של צ'אטבוט AI לעסקים — מ-except: pass שמעלים כשלים, דרך העברה לנציג לפי ניחוש של טקסט, ועד מגבלות האורך של כל ערוץ."

מאמר הסורק (`web-scraper-telegram-alerts`):
- הכותרת, התאריך והתקציר בדף הבית לא השתנו (התקציר עדיין מתאר נכון את התוכן).
- פתיחה חדשה שמתארת את הפרויקט עצמו (בוט שסורק קבוצות פייסבוק ושולח לידים לטלגרם, על שרת של 512MB) ואת שתי השאלות המרכזיות: כפילויות ועלות ה-AI.
- המבנה מסודר לפי המסלול של פריט: סריקה ← גלילה ← כפילויות ← מילות מפתח ← סיווג AI ← התראה ← זיכרון ← התחברות שפגה. הסעיפים "טעויות נפוצות" ו"עקרונות זהב" הוסרו, והתוכן שלהם שולב בסעיפים עצמם (למשל "מזהה מומצא שובר הכול" נמצא עכשיו בסעיף הכפילויות). הסיכום הוא "בשורה התחתונה" עם שלושה עקרונות.
- תיקונים בקוד: `scrape_page` קורא ל-`raise_for_status()` ולא נופל על פריט בלי קישור (`has_real_url` מחושב לפי קיום הקישור, במקום `True` קבוע). `scrape_with_browser` מקבל דפדפן משותף, פותח context לכל דף וסוגר אותו ב-`finally`, וחסימת המשאבים הכבדים עברה לפונקציה נפרדת `block_heavy`. `classify_batch` רושם כל כשל בלוג, ופריט שהסיווג שלו נכשל מקבל `{"relevant": None, "failed": True}` במקום `{"relevant": False}`, כדי שתקלה לא תיראה כמו "לא רלוונטי".
- תיבת האזהרה בסעיף מילות המפתח: בטקסט המקור היא כתובה בתחביר `::: warning` ... `:::`, ש-Streamdown (המרנדר של הבלוג) לא תומך בו ומציג כטקסט גולמי (נבדק ברינדור). היא הומרה לציטוט בתחביר שכבר משמש בבלוג: `> **אזהרה:** ...`.

**ליישום מחדש:**
1. ב-`client/src/pages/BlogPost.tsx`, באובייקט `blogPosts`: להחליף את כל ערך ה-`content` של `"chatbot-ai-antipatterns"` ושל `"web-scraper-telegram-alerts"` בטקסט החדש, ולהעתיק אותו כמות שהוא מאותו קובץ בריפו הזה. מקור הטקסט הוא הפתקים "12 מלכודות בצ'אטבוט AI — גרסה משוכתבת" ו"סורק אתרים עם התראות טלגרם — גרסה משוכתבת" בלוח "ארכיון" ב-CodeKeeper, בלי שורת הכותרת ושורת התאריך שבראשם (הן מוצגות מהשדות `title` ו-`date`), ועם המרת תיבת האזהרה שלמעלה.
2. כללי escape בתוך ה-template literal: כל `\` נכתב `\\` (למשל `r"[\\uE000-\\uF8FF]"` ו-`:\\n{ADMIN_URL}`), כל backtick נכתב `` \` ``, וכל `${` נכתב `\${`.
3. לעדכן את `title` של `"chatbot-ai-antipatterns"` ל-"12 מלכודות בבניית צ'אטבוט AI לפרודקשן".
4. ב-`client/src/pages/Home.tsx`, במערך `blogPosts`, לעדכן את `title` ואת `excerpt` של הפריט עם `slug: "chatbot-ai-antipatterns"` לערכים שלמעלה.

**אימות:** ה-`content` של שני המאמרים הוערך כ-JavaScript (כמו שהדפדפן מקבל אותו) והושווה לטקסט הפתקים: זהה תו-בתו, פרט להמרת תיבת האזהרה. בנוסף נבדק ב-Chromium דרך Playwright מול build פרודקשן: הכותרות, מספר הכותרות ובלוקי הקוד הגלויים תואמים למקור (13 כותרות ו-16 בלוקים בצ'אטבוט, 12 כותרות ו-9 בלוקים בסורק), אין `:::` גולמי בדף, תיבת האזהרה מוצגת כ-blockquote, וכפתור "העתק את כל המאמר" מעתיק בדיוק את הכותרת, התאריך והטקסט החדש. שלושת המאמרים האחרים לא השתנו.

## [2026-09-08] כפתור העתקת מאמר שלם ללוח בעמוד הבלוג

**קבצים שהשתנו:**
- `client/src/pages/BlogPost.tsx` — (שונה) נוספה קומפוננטת `CopyArticleButton` ושני מופעים שלה בעמוד המאמר

**פירוט:**
בכל מאמר בבלוג נוספו שני כפתורי העתקה שמעתיקים את המאמר כולו ללוח כ-Markdown: אחד בפינה הימנית של כותרת חלון הטרמינל (למעלה, ליד שם הקובץ `<slug>.md`), ואחד בסוף גוף המאמר מעל השוליים התחתונים, כדי שלא צריך לגלול חזרה למעלה.

זה אפשרי בלי שום המרה מ-HTML כי תוכן המאמרים כבר שמור כ-Markdown גולמי במחרוזת `content` שבאובייקט `blogPosts`, ורק מרונדר דרך `Streamdown`. הכפתור מעתיק את המחרוזת המקורית, לא את ה-DOM.

מה שמועתק בפועל: `# <כותרת>` ואחריו שורה ריקה, התאריך, שורה ריקה, וכל ה-`content` הגולמי — כלומר בדיוק מה שמוצג בראש העמוד ואחריו המאמר.

יישום:
1. קומפוננטה `CopyArticleButton({ markdown, compact })` עם `useState` בשלושה מצבים — `idle` / `copied` / `error`. במצב `copied` האייקון מתחלף מ-`Copy` ל-`Check` והכיתוב ל"הועתק", ובמצב `error` הכיתוב "ההעתקה נכשלה". `useEffect` מחזיר את המצב ל-`idle` אחרי 2 שניות ומנקה את הטיימר ב-cleanup.
2. `navigator.clipboard.writeText` נקרא ישירות בתוך ה-`onClick` (בלי await לפניו) כדי לשמור על transient user activation — נדרש ב-Firefox וב-Safari בכל העתקה. הגישה ל-`navigator.clipboard` נמצאת בתוך ה-`try`, כי מחוץ ל-secure context היא עצמה זורקת.
3. `compact` שולט בגודל: גרסה קטנה בכותרת הטרמינל עם הכיתוב "העתק", וגרסה רגילה בתחתית עם "העתק את כל המאמר".
4. הכפתור העליון ממוקם ב-`div` עם `ml-auto` בתוך `.terminal-header` (שהוא `display: flex`), והתחתון ב-`div` עם `mt-10 pt-6 border-t border-border/40 flex justify-end` מתחת ל-`Streamdown`.

ייבואים שנוספו: `useState` מ-react, ו-`Check`, `Copy` מ-`lucide-react`.

**אימות:** נבדק ב-Chromium דרך Playwright על שני מאמרים (`chatbot-ai-antipatterns` ו-`web-scraper-telegram-alerts`). בכל אחד: הלוח אופס לערך זקיף לפני הלחיצה, ואחרי לחיצה על כל אחד משני הכפתורים הטקסט שבלוח היה זהה תו-בתו ל-Markdown שחולץ ישירות מקוד המקור (11,240 ו-8,522 תווים). אותה בדיקה הורצה על הקוד שלפני השינוי ונכשלה (0 כפתורים) — כלומר היא מסוגלת להיכשל.

## [2026-08-19] הנחיות סגנון וקישור לאתר התיעוד בסוכן ה-AI של CodeKeeper

**קבצים שהשתנו:**
- `server/index.ts` — (שונה) עדכון `SYSTEM_PROMPT` בנקודת הקצה `/api/ask-ai`

**פירוט:**
ל-System Prompt של סוכן ה-AI שעונה על שאלות לגבי CodeKeeper נוספו שני סעיפים בסוף רשימת הכללים, מיד לפני השורה שמציגה את המסמך המצורף:

## סגנון ניסוח המענה לשאלות
* ענה ישר לשאלה, בלי הקדמות
* הימנע משפה גבוהה
* הימנע משפה מתנשאת
* דבר בגובה העיניים
* שמור על טון צנוע אבל בטוח בעצמו
* הימנע מהפרזה על איכות הפיצ'רים
* ספק מידע טכני, אמין, ואמיתי, לפי הבנתך מקריאת מסמך התכונות של CodeBot שמצורף לך

## צירוף אתר התיעוד
* אם יש משתמש שנראה באמת מתעניין, ושואל מס' שאלות (~3) תוכל לצרף לו קישור לאתר התיעוד שלנו (זהו תיעוד מקיף במיוחד על CodeKeeper): https://amirbiron.github.io/CodeBot/
* אל תצרף את הלינק יותר מפעם אחת פר שיחת משתמש

בנוסף בוצעו ארבעה שינויים בניסוח הקיים:
1. שורת הפתיחה: שם המוצר שונה מ-`CodeBot.` ל-`CodeKeeper (נקרא גם CodeBot).`
2. השורה שאחריה: "השתמש במסמך התיעוד המצורף" ← "השתמש במסמך סיכום הפיצ'רים והתכונות המצורף", והתווית בתחתית הפרומפט שונתה בהתאם מ-"מסמך תיעוד הפרויקט:" ל-"מסמך סיכום הפיצ'רים ותכונות הפרויקט:".
3. מהשורה על רשימות ארוכות הוסרו דוגמאות הפיצ'רים הקשיחות ("כמו חיפוש מתקדם, אינטגרציה עם GitHub, ולוח ה-Kanban"), כך שהסוכן מושך אותן מהמסמך המצורף במקום מרשימה שלא מתעדכנת.
4. הבולט "תמיד שמור על טון מקצועי, צנוע אבל בטוח בעצמו (כמו אמיר)" הוסר מרשימת הכללים, והטון עבר לסעיף הסגנון החדש כ"שמור על טון צנוע אבל בטוח בעצמו".

הערה ליישום מחדש: הכתובת נכתבת ללא גרשיים אחוריים (backticks) כי הפרומפט יושב בתוך template literal של JavaScript, וגרש אחורי היה סוגר את המחרוזת.

הסעיף השני מתאפשר כי הפרונט שולח את היסטוריית השיחה בכל בקשה ל-`/api/ask-ai` (עד 20 הודעות אחרונות), כך שהמודל רואה כמה שאלות נשאלו והאם הקישור כבר נשלח.

## [2026-07-18] עדכון שם וקישור Landing Page לפרויקט AI Business Chatbot

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) שם הפרויקט וקישור ה-Landing Page
- `README.md` — (שונה) עדכון שם הפרויקט ברשימת ה-showcase

**פירוט:**
בפרויקט עם `slug: "ai-business-bot"` בוצעו שני שינויים:
1. שדה `title` שונה מ-`"AI Business Bot"` ל-`"AI Business Chatbot"`.
2. שדה `repo` (כפתור "Landing Page", `repoLabel: "Landing Page"`) שונה מ-`"https://amirbiron.github.io/landing-page/"` ל-`"https://amirbiron.github.io/Chatbot4U/"`.

בנוסף, ב-`README.md` עודכן שם הפרויקט ברשימת פרויקטי ה-showcase מ-`AI Business Bot` ל-`AI Business Chatbot` לשמירת עקביות.

ה-`slug` נשאר `ai-business-bot` כדי לא לשבור את ה-routing/כתובות הקיימות.

## [2026-07-09] רינדור Markdown בתשובות סוכן ה-AI (עמוד Ask AI)

**קבצים שהשתנו:**
- `client/src/pages/AskAI.tsx` — (שונה) תשובות הסוכן מרונדרות עכשיו כ-Markdown במקום טקסט גולמי

**פירוט:**
עד עכשיו תשובות סוכן ה-AI הוצגו כטקסט רגיל, כך שתחביר Markdown שהמודל מחזיר (למשל `` `code` ``, בלוקי קוד, וכוכביות `**הדגשה**`) הופיע כתווים גולמיים ולא כעיצוב. הוחלף הרינדור כך שהתשובות עוברות דרך הקומפוננטה `Streamdown` (מהחבילה `streamdown`, שכבר בשימוש בעמוד הבלוג `BlogPost.tsx`) — כך קוד, הדגשות ורשימות מוצגים מעוצבים.

**ליישום מחדש:**
1. בראש `client/src/pages/AskAI.tsx` להוסיף את ה-import:
   ```ts
   import { Streamdown } from "streamdown";
   ```
2. באזור רינדור ההודעות, בענף של `msg.role === "assistant"`, להחליף את השורה שהציגה את הטקסט הגולמי:
   ```tsx
   <div className="text-foreground/90">{msg.content}</div>
   ```
   ברינדור Markdown עטוף ב-`prose`:
   ```tsx
   {/* רינדור התשובה כ-Markdown (קוד, הדגשות, רשימות) */}
   <div className="prose prose-invert prose-sm max-w-none text-foreground/90">
     <Streamdown>{msg.content}</Streamdown>
   </div>
   ```
3. הודעות המשתמש (`msg.role === "user"`) נשארות טקסט רגיל ללא שינוי.

**תיקון המשך (מרווחים גדולים):** אחרי המעבר ל-Markdown הופיעו רווחים אנכיים גדולים בתשובות, כי המחלקה `whitespace-pre-wrap` שעל בועת ההודעה שימרה את השורות הריקות שבין בלוקי ה-Markdown (בנוסף למרווחי `prose`). התיקון:
1. להעביר את `whitespace-pre-wrap` מהמחלקה המשותפת של הבועה כך שתחול **רק על הודעות המשתמש** (`msg.role === "user"`), ולא על תשובות הסוכן — שם ה-Markdown כבר מטפל במרווחים.
2. להדק את מרווחי ה-`prose` בעטיפת התשובה עם utilities: `prose-p:my-2 prose-headings:my-3 prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5 prose-pre:my-2`.

## [2026-05-23] קיצור fullDescription בארבעת הפרויקטים החדשים

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) קוצרו שדות `fullDescription` עבור myAgent, LeadsFlow, ContentFlow ו-OfferFlow

**פירוט:**
הוסרו פסקאות "כוללת..." הארוכות שפירטו את היכולות הטכניות מתוך `fullDescription` של ארבעת הפרויקטים החדשים, כי הפירוט הטכני כבר מופיע בלאו הכי בשדות `features` ו-`challenges` ובסקציות הייעודיות בעמוד הפרויקט. הטקסט המקוצר משאיר רק את ה-pitch הקצר.

- `myagent`: הוסר "ויש דשבורד Next.js לניהול בסיס הידע, מעקב והשתלטות על שיחות. נפרס כשלושה שירותים נפרדים ב-Render עם Persistent Disks לשמירת סשנים."
- `leadsflow`: הוסר "עם כפתור 'שלח' inline, בסיס ידע (FAQ) עם חיפוש סמנטי (pgvector + OpenAI embeddings), שכבת ספקים מופשטת ל-WhatsApp (Green API / Meta Cloud API), multi-tenant מלא עם הצפנת credentials (Fernet), ו-follow-up אוטומטי ללידים שלא ענו אליהם." — נשאר "...כוללת התראות טלגרם בזמן אמת על לידים חמים."
- `contentflow`: הוסר "כוללת Onboarding שמלמד את המערכת על העסק, פרופיל עסק מתמשך שכל פוסט נשען עליו, יצירת תוכן עם Prompt Caching של Claude Sonnet 4.6 (חוסך עלות וזמן דרמטית), מערכת Auth רב-משתמשית, ו-UI עברית עם Design System אחיד."
- `offerflow`: הוסר "כוללת עורך עם תצוגה חיה (Split-View), הפקת PDF ממותג בעברית עם WeasyPrint, חישובי מע\"מ, AI לניסוח טקסטים, קטלוג שירותים, עמוד צפייה ציבורי עם כפתורי אישור/דחייה, שליחה ב-Email ו-WhatsApp Deep Link, Onboarding 5 שלבים, 9 פלטות צבע סמנטיות עם בדיקת WCAG, גרסאות (Revisions), Prompt Caching שחוסך 70-80% מעלות ה-AI, ודשבורד KPIs."

**ליישום מחדש:**
בקובץ `client/src/lib/projects.ts`, ב-`fullDescription` של ארבעת האובייקטים `myagent` / `leadsflow` / `contentflow` / `offerflow` — למחוק את המשפטים שמתחילים ב"כוללת..." (או ב"ויש דשבורד..." עבור myAgent) עד סוף ה-fullDescription, ולהשאיר רק את הפסקה הראשונה (ה-pitch הקצר).

## [2026-05-23] שינוי שם EmailFlow → LeadsFlow + החלפת תמונות הכרטיס ל-CloudFront

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) שם ו-slug של EmailFlow → LeadsFlow; שדה `image` של ארבעת הפרויקטים החדשים עודכן ל-URLי CloudFront ייעודיים

**פירוט:**
1. **שינוי שם**: הפרויקט `emailflow` (EmailFlow) שונה ל-`leadsflow` (LeadsFlow), כי המערכת מטפלת בכמה ערוצים (לא רק מייל). הוחלפו רק `slug` ו-`title` — שאר התוכן (description / subtitle / fullDescription / tech / mermaid / challenges / features) נשאר זהה.
2. **תמונות כרטיס (image)** — הוחלפו מצילומי מסך מקומיים לאיורי תדמית ב-CloudFront:
   - `myagent`: `https://d2xsxph8kpxj0f.cloudfront.net/310519663036748622/C8CMzJWXcynJDR75BV9TgK/myagent-7Lod562R8dLjThpijRkjRn.webp`
   - `leadsflow`: `https://d2xsxph8kpxj0f.cloudfront.net/310519663036748622/C8CMzJWXcynJDR75BV9TgK/leadsflow-Hab8u6YTDprDoPcciCNpYj.webp`
   - `contentflow`: `https://d2xsxph8kpxj0f.cloudfront.net/310519663036748622/C8CMzJWXcynJDR75BV9TgK/contentflow-EBa2b5dteRp3ZzuJDjF3mU.webp`
   - `offerflow`: `https://d2xsxph8kpxj0f.cloudfront.net/310519663036748622/C8CMzJWXcynJDR75BV9TgK/offerflow-2CDpNggdSfmGNBbDEYjzn9.webp`
3. **screenshots** — נשארו צילומי המסך הפנימיים מ-`/projects/...` ללא שינוי (משמשים בגלריה של עמוד הפרויקט).
4. **imagePosition של offerflow** — הוסר (כבר לא רלוונטי, האיור הוא ריבועי/מתאים מרכזית).

**ליישום מחדש:**
1. ב-`client/src/lib/projects.ts`: למצוא את `slug: "emailflow"` ו-`title: "EmailFlow"` ולהחליף ל-`slug: "leadsflow"` ו-`title: "LeadsFlow"`.
2. לכל אחד מארבעת האובייקטים החדשים — להחליף את שדה `image` ב-URL ה-CloudFront הייעודי שלמעלה. שדה `screenshots` נשאר עם המסלולים המקומיים. ב-`offerflow` להסיר את `imagePosition: "top"`.

## [2026-05-23] חיבור צילומי מסך לפרויקטים החדשים (myAgent / EmailFlow / ContentFlow / OfferFlow)

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) שדות `image` ו-`screenshots` עודכנו עבור ארבעת הפרויקטים החדשים
- `client/public/projects/Screenshot_20260511_190937_Chrome.jpg` — (נוסף) צילום מסך של myAgent (דף הגדרות / סיסטם פרומפט)
- `client/public/projects/Screenshot_20260516_121229_Chrome.jpg` — (נוסף) צילום מסך של EmailFlow (דואר נכנס מאוחד)
- `client/public/projects/Screenshot_20260523_223347_Chrome.jpg` — (נוסף) צילום מסך של ContentFlow (בחירת סוג פוסט)
- `client/public/projects/Screenshot_20260523_223356_Chrome.jpg` — (נוסף) צילום מסך של ContentFlow (טופס יצירת תוכן)
- `client/public/projects/Screenshot_20260523_223540_Chrome.jpg` — (נוסף) צילום מסך של OfferFlow (עמוד צפייה ציבורי של הצעת מחיר)

**פירוט:**
חיבור צילומי המסך שהועלו ל-`client/public/projects/` למערך `projects.ts`:

- `myagent`: `image` ו-`screenshots[0]` = `/projects/Screenshot_20260511_190937_Chrome.jpg`
- `emailflow`: `image` ו-`screenshots[0]` = `/projects/Screenshot_20260516_121229_Chrome.jpg`
- `contentflow`: `image` ו-`screenshots[0]` = `/projects/Screenshot_20260523_223347_Chrome.jpg`; `screenshots[1]` = `/projects/Screenshot_20260523_223356_Chrome.jpg`
- `offerflow`: `image` ו-`screenshots[0]` = `/projects/Screenshot_20260523_223540_Chrome.jpg`; נוסף `imagePosition: "top"` כי הצילום ארוך (טופס מלא) — שלא ייחתך באמצע בכרטיס בדף הבית

**ליישום מחדש:**
1. להעלות את חמשת הקבצים לתיקייה `client/public/projects/` (השמות מעלה).
2. ב-`client/src/lib/projects.ts`, לכל אחד מארבעת האובייקטים החדשים להחליף `image: ""` ו-`screenshots: []` במסלולים שלמעלה. עבור `offerflow` להוסיף גם `imagePosition: "top"` כדי שהצילום הארוך לא ייחתך בכרטיס.

## [2026-05-23] עדכון רשימת הפרויקטים — הסרת MarkdownBot ו-ModularBot, הוספת myAgent / EmailFlow / ContentFlow / OfferFlow ושינוי סדר

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) הוסרו שני פרויקטים, נוספו ארבעה חדשים, וסדר הפרויקטים עודכן

**פירוט:**
עדכון מערך `projects` בקובץ `client/src/lib/projects.ts` בהתאם להחלטת בעל הפורטפוליו:

1. **הוסרו** הפרויקטים הבאים מהמערך:
   - `markdownbot` (MarkdownBot)
   - `modularbot` (ModularBot)

2. **נוספו** ארבעה פרויקטים חדשים (כל אחד כאובייקט `ProjectData` מלא — `slug`, `title`, `description`, `subtitle`, `fullDescription`, `tech`, `image`, `screenshots`, `mermaidDiagram`, `demo`, `repo`, `challenges`, `features`):
   - `myagent` — myAgent: סוכן AI אישי לוואטסאפ ולטלגרם (FastAPI · MongoDB · Node.js · whatsapp-web.js · Telethon · Next.js 14 · Tailwind · Gemini 2.5 Pro / Claude Sonnet · Render). שלושה שירותים נפרדים ב-Render עם Persistent Disks, אבטחה דו-שכבתית (WEBHOOK_SECRET ו-DASHBOARD_TOKEN), RAG מבסיס ידע אישי, דשבורד Next.js.
   - `emailflow` — EmailFlow: Inbox מאוחד למייל/WhatsApp/Messenger/Instagram עם Claude Haiku לסיווג + Lead Score, Claude Sonnet לטיוטת תשובה, FAQ עם pgvector + OpenAI embeddings, התראות טלגרם עם כפתור Send inline, multi-tenant + Fernet, APScheduler ל-follow-up. סטאק: FastAPI · SQLAlchemy 2.0 async · PostgreSQL + pgvector · Anthropic Claude · OpenAI Embeddings · Green API / Meta Cloud API · Next.js 15 · Tailwind · shadcn/ui · APScheduler · Render · Supabase.
   - `contentflow` — ContentFlow: מחולל פוסטים שיווקיים בעברית עם פרופיל עסק מתמשך, ניתוח דוגמאות סגנון, Claude Sonnet 4.6 + Prompt Caching, מערכת Auth רב-משתמשית. סטאק: FastAPI · MongoDB · Anthropic Claude (Sonnet 4.6) · Jinja2 · Alpine.js · Tailwind · Render.
   - `offerflow` — OfferFlow: מחולל הצעות מחיר ב-AI עם Quick AI (תיאור חופשי → JSON), עורך Split-View, WeasyPrint לעברית RTL, חישובי מע"מ ומספור אוטומטי, AI לניסוח, קטלוג שירותים, עמוד צפייה ציבורי (`/q/{token}`) עם חתימה דיגיטלית canvas ו-tracking, שליחה ב-Email/WhatsApp Deep Link, Onboarding 5 שלבים, 9 פלטות צבע + WCAG, גרסאות (Revisions), Prompt Caching (חיסכון 70-80%), דשבורד KPIs. סטאק: FastAPI · Python 3.11 · MongoDB Motor async · Anthropic Claude Sonnet 4.6 + Prompt Caching · WeasyPrint · Jinja2 · Tailwind · Alpine.js · Cloudflare R2 · Render.

   הטקסטים המלאים (description / subtitle / fullDescription / challenges / features / mermaidDiagram) מופיעים בקובץ. עבור ארבעת הפרויקטים החדשים `image: ""`, `screenshots: []`, `demo: "#"`, `repo: "#"` — אין עדיין תמונות/דמו ציבוריים.

3. **סדר חדש** של מערך `projects` (זה הסדר שבו הם מופיעים בקובץ ובדף הבית):
   1. `ai-business-bot` — AI Business Bot
   2. `myagent` — myAgent
   3. `fb-leads-scanner` — FB Leads Scanner
   4. `emailflow` — EmailFlow
   5. `contentflow` — ContentFlow
   6. `offerflow` — OfferFlow
   7. `mentoros` — MentorOS
   8. `codekeeper` — CodeKeeper
   9. `routine-anchors` — שגרה בחוסר שגרה

**ליישום מחדש:**
- לפתוח את `client/src/lib/projects.ts`.
- למחוק את האובייקטים של `slug: "markdownbot"` ו-`slug: "modularbot"` מהמערך `projects`.
- לארגן מחדש את שאר האובייקטים הקיימים (mentoros, codekeeper, fb-leads-scanner, ai-business-bot, routine-anchors) לפי הסדר החדש שלמעלה.
- להוסיף ארבעה אובייקטים חדשים (`myagent`, `emailflow`, `contentflow`, `offerflow`) במיקומים המתאימים בסדר. לכל אחד למלא את כל השדות החובה של `ProjectData`. אם אין תמונה — `image: ""` ו-`screenshots: []`; אם אין דמו/repo ציבוריים — `demo: "#"` ו-`repo: "#"`. דיאגרמת `mermaidDiagram` נכתבה כ-`graph TB` (או `graph TD`) ומציגה את הרכיבים הראשיים של כל מערכת.
- אין צורך בשינויים נוספים (Home / ProjectPage / App routes) — הקבצים האלה ניזונים אוטומטית מהמערך `projects` לפי `slug`.

## [2026-05-05] הוספת פוסט בלוג חדש: "12 מלכודות שלמדתי בדרך הקשה מבניית צ'אטבוט AI בפרודקשן"

**קבצים שהשתנו:**
- `client/src/pages/BlogPost.tsx` — (שונה) נוסף פוסט חדש תחת המפתח `chatbot-ai-antipatterns` באובייקט `blogPosts`
- `client/src/pages/Home.tsx` — (שונה) נוסף פריט חדש בראש מערך `blogPosts` עם הכותרת, התאריך, התקציר וה-slug המתאים

**פירוט:**
פוסט חדש לבלוג שמתאר 12 אנטי-פטרנים שלמדתי מבניית צ'אטבוט AI בפרודקשן (RAG + intent detection + ערוצי טלגרם/וואטסאפ). הפוסט נכתב בסגנון נרטיבי שמתאים לשאר פוסטי הבלוג (לקחים מהשטח עם דוגמאות קוד), ולא כמדריך רפרנס.

12 המלכודות המתועדות:
1. `except: pass` שמסתיר באגים — חובה ל-`logger.error`
2. קריאת LLM בלי rate limiting (callbacks/deep links/follow-ups שעוקפים)
3. כתיבת PII לפני consent
4. שכפול לוגיקת RAG בין נתיבים שונים
5. Fuzzy detection ל-handoff (חובה טוקן `[HANDOFF]` דטרמיניסטי)
6. לולאת I/O בלי try/except פנימי לכל איטרציה
7. JSON output בלי דוגמה ושמות שדות מפורשים בפרומפט
8. `asyncio.run_coroutine_threadsafe` בלי `add_done_callback`
9. דריסת מונים בפונקציית error handler
10. שכפול לוגיקת WHERE בין `get_X` ל-`count_X`
11. גבולות ערוץ לא בדוקים (WhatsApp 1600 תווים שקוצץ בשקט)
12. dead code ב-routes ללא UI שקורא להם

**ליישום מחדש:**
1. ב-`client/src/pages/BlogPost.tsx`, להוסיף ערך חדש בראש האובייקט `blogPosts` עם המפתח `"chatbot-ai-antipatterns"`. הערך צריך לכלול `title`, `date: "05-05-2026"`, ו-`content` שהוא template literal (backticks) של תוכן ה-Markdown של הפוסט. שים לב שכל backtick בתוך התוכן (למשל בלוקי קוד \`\`\`python) חייב escape ל-\`.
2. ב-`client/src/pages/Home.tsx`, בתוך `const blogPosts = [...]`, להוסיף פריט חדש *בראש המערך* (לפני "מדריך ליצירת בוט טרמינל"). הפריט: `{ title, date: "05-05-2026", excerpt, slug: "chatbot-ai-antipatterns" }`. ה-excerpt: "אנטי-פטרנים שתועדו אחרי שזה קרה בפרודקשן — מ-except: pass שמסתיר באגים, דרך handoff עם fuzzy matching, ועד גבולות ערוץ שקוצצים הודעות בשקט."
3. אין צורך בשינויים נוספים — ה-routing (`/blog/:slug`) מטפל אוטומטית בפוסטים חדשים שמתווספים לאובייקט.

## [2026-05-03] העברת שאלון האפיון מ-`survey/index.html` ל-`docs/survey.html`

**קבצים שהשתנו:**
- `survey/index.html` — (נמחק) הקובץ הוסר ממיקומו הקודם
- `docs/survey.html` — (נוסף) אותו תוכן הועבר לכאן ללא שינויים

**פירוט:**
GitHub Pages במצב "Deploy from a branch" מאפשר לבחור רק `/(root)` או `/docs` כתיקיית מקור — לא תיקיות אחרות. כדי שאפשר יהיה לחשוף את השאלון דרך GitHub Pages בלי לשים אותו ב-root של האתר, הקובץ הועבר לתיקיית `docs/` הקיימת תחת השם `survey.html`. תוכן הקובץ זהה לחלוטין למה שהיה ב-`survey/index.html` (כולל המייל `amirbiron@gmail.com` שמוגדר בפונקציית `sendEmail`).

ליישום מחדש:
1. למחוק את `survey/index.html` (ואת התיקייה `survey/` אם נשארה ריקה).
2. ליצור `docs/survey.html` עם אותו תוכן בדיוק.
3. בהגדרות GitHub Pages של הריפו: Source = Deploy from a branch, Branch = `main`, Folder = `/docs`. הדף יהיה זמין בכתובת `https://<user>.github.io/<repo>/survey.html`.

## [2026-05-03] עדכון כתובת המייל בשאלון האפיון

**קבצים שהשתנו:**
- `survey/index.html` — (שונה) הוחלף ה-placeholder `YOUR_EMAIL@example.com` בכתובת `amirbiron@gmail.com` בפונקציית `sendEmail` שב-script המוטמע

**פירוט:**
בפונקציית `sendEmail` שבתוך `<script>` של `survey/index.html`, המשתנה `yourEmail` מקבל כעת את הערך הקבוע `'amirbiron@gmail.com'` (הוסרה גם הערת ה"החלף כאן..."). זו הכתובת שאליה ייפתח חלון ה-mailto עם תוכן השאלון בלחיצה על "📧 שלח במייל".

## [2026-05-03] הוספת עמוד שאלון אפיון לדף נחיתה (עצמאי, מחוץ לאפליקציית הפורטפוליו)

**קבצים שהשתנו:**
- `survey/index.html` — (נוסף) עמוד HTML עצמאי בעברית (RTL) המכיל שאלון אפיון ללקוחות שמזמינים בניית דף נחיתה

**פירוט:**
נוסף עמוד HTML יחיד בנתיב `survey/index.html` בשורש הריפו (מחוץ לתיקיית `client/` של אפליקציית ה-React, כך שאינו נכלל בבילד של Vite ולא נטען ע"י אפליקציית הפורטפוליו). הקובץ self-contained: כל ה-CSS וה-JS משובצים בתוכו, ללא תלויות חיצוניות מלבד פונט Heebo מ-Google Fonts.

תכולת השאלון — 7 סקשנים:
1. פרטים כלליים (שם, עסק, תחום, טלפון, מייל, אתר קיים)
2. מטרת הדף (מטרה עיקרית, מדד הצלחה, יעד הלידים, זמן תגובה)
3. קהל היעד (לקוח אידיאלי, כאב, התנגדויות, לקוח אחרון מעולה)
4. ההצעה (מה מציעים, מחיר, מבצע, מה כלול, זמן אספקה)
5. בידול ואמינות (3 סיבות, מתחרים, סטטיסטיקות, social proof)
6. חומרים קיימים ומיתוג (assets, צבעים, השראה, סגנון)
7. דרישות טכניות (דומיין, אינטגרציות, תקציב, לוח זמנים, הערות)

פיצ'רים:
- פס התקדמות sticky בראש הדף שמתעדכן לפי שדות שמולאו (כל קבוצת checkbox נספרת כשדה אחד)
- שלוש פעולות שליחה: `mailto:` (יש להחליף ידנית את `YOUR_EMAIL@example.com` במייל האמיתי בקוד), העתקה ללוח (לוואטסאפ), והורדה כ-PDF דרך חלון הדפסה.
- עיצוב dark עצמאי (לא קשור ל-Tailwind של הפורטפוליו), עם gradient כחול-סגול, כרטיסים, אנימציות fadeUp לסקשנים, ו-toast להודעות.
- רספונסיבי (media query ל-640px ומטה).

ליישום מחדש:
1. צור תיקייה `survey/` בשורש הריפו (לא בתוך `client/`).
2. הוסף את `survey/index.html` עם התוכן של הקומיט הזה.
3. החלף בקוד ה-JS (פונקציית `sendEmail`) את `YOUR_EMAIL@example.com` בכתובת המייל האמיתית של בעל העסק.
4. כדי לחשוף את העמוד דרך השרת בפרודקשן, יש להגדיר ב-`server/index.ts` נתיב סטטי שמגיש את התיקייה (אופציונלי — תלוי איך רוצים לחשוף את הדף ללקוחות. אפשר גם לפרוס בנפרד כ-static page).

## [2026-04-19] הסרת פוסט בלוג "סנכרון בזמן אמת בין Telegram Bot ל-Web App"

**קבצים שהשתנו:**
- `client/src/pages/Home.tsx` — (שונה) הוסר האובייקט של הפוסט ממערך `blogPosts`
- `client/src/pages/BlogPost.tsx` — (שונה) הוסרה המפתח `"telegram-bot-webapp-sync"` מאובייקט `blogPosts`

**פירוט:**
הפוסט "סנכרון בזמן אמת בין Telegram Bot ל-Web App — ואיך מאמתים משתמשים בצורה מאובטחת" (slug: `telegram-bot-webapp-sync`, תאריך 10-02-2026) הוסר לחלוטין מהבלוג.

ליישום מחדש:
1. ב-`client/src/pages/Home.tsx`, במערך `blogPosts` (בתוך הקומפוננטה `Home`), להסיר את האובייקט עם `slug: "telegram-bot-webapp-sync"`. הפוסט הבא לפניו הוא `distributed-lock-mongo`.
2. ב-`client/src/pages/BlogPost.tsx`, באובייקט `blogPosts` הגלובלי בראש הקובץ, להסיר את כל הערך תחת המפתח `"telegram-bot-webapp-sync"` (כולל `title`, `date`, `content`).

## [2026-04-19] שחזור מיקום גלילה בחזרה לדף הראשי

**קבצים שהשתנו:**
- `client/src/hooks/useScrollRestoration.ts` — (נוסף) Hook חדש לשמירה ושחזור של מיקום הגלילה בדף הבית
- `client/src/pages/Home.tsx` — (שונה) שימוש ב-hook החדש כדי שלחיצה על "Back to Portfolio" תחזיר את המשתמש למיקום האחרון שבו היה, במקום לראש הדף

**פירוט:**
עד היום, לחיצה על "Back to Portfolio" בכל אחד מעמודי המשנה (פרויקט, המלצה, פוסט בלוג) החזירה את המשתמש לראש דף הבית. כעת המיקום האחרון נשמר ומשוחזר.

מימוש: נוסף hook בשם `useHomeScrollRestoration` בקובץ חדש `client/src/hooks/useScrollRestoration.ts`. ה-hook:
1. בעת עליית הרכיב (mount) — קורא מ-`sessionStorage` את המפתח `"home:scrollY"`, ואם יש ערך תקין מפעיל `window.scrollTo(0, y)` בתוך `requestAnimationFrame` (כדי להבטיח שה-DOM קיים). **חשוב:** יש לשמור את ה-id שמוחזר מ-`requestAnimationFrame` במשתנה `rafId`, ולבטלו ב-cleanup דרך `cancelAnimationFrame(rafId)` — אחרת אם Home מפורק לפני שה-callback רץ, ה-`scrollTo` ירוץ על עמוד המשנה החדש.
2. ברקע — מאזין ל-event של `scroll` על `window`, מעדכן משתנה סגירה בשם `latestY = window.scrollY` על כל scroll, ושומר את הערך ל-sessionStorage עם throttle של 150ms (דרך `setTimeout`). **חשוב:** יש לשמור את ה-timer id שמוחזר מ-`setTimeout` במשתנה (למשל `timerId`), ולא רק דגל בוליאני. אחרת טיימר ממתין שיירה אחרי unmount ידרוס את המיקום שנשמר ב-cleanup ב-0.
3. בעת פירוק הרכיב (cleanup) — מסיר את ה-listener, מבטל את ה-RAF הממתין אם קיים, מבטל את הטיימר הממתין דרך `clearTimeout(timerId)` אם קיים, ואז שומר פעם אחרונה. **קריטי:** השמירה ב-cleanup חייבת לכתוב את `latestY` (הערך שנצפה לאחרונה כשה-hook היה פעיל) ולא את `window.scrollY` הנוכחי. הסיבה: ה-cleanup רץ אחרי ש-wouter כבר החליף את הרכיב (ו-ProjectPage/TestimonialPage/AskAI עולים מאחורי `Suspense fallback` קטן — ספינר בלבד), ולכן `window.scrollY` כבר נחתך ל-0 בזמן ה-cleanup, וקריאה שלו הייתה דורסת את המיקום הנכון.

שימוש: בקובץ `client/src/pages/Home.tsx`, מיד בתוך רכיב `Home` (לפני שאר ה-state), מוסיפים `useHomeScrollRestoration();` וייבוא מתאים: `import { useHomeScrollRestoration } from "@/hooks/useScrollRestoration";`.

אין צורך לשנות את עמודי המשנה (`ProjectPage`, `TestimonialPage`, `BlogPost`) — כפתורי "Back to Portfolio" שלהם ממשיכים לקרוא ל-`setLocation("/")`, וה-hook ב-Home דואג לשחזר את הגלילה. ה-scrollTo(0,0) שקיים ב-useEffect של עמודי המשנה עצמם (בכניסה אליהם) נשאר כפי שהוא.

## [2026-04-15] הוספת המלצה חדשה — WeRAI (מתאם לקוחות)

**קבצים שהשתנו:**
- `client/src/lib/testimonials.ts` — (שונה) הוספת ערך שלישי למערך `testimonials`
- `client/public/testimonials/feedback-werai.png` — (נוסף) צילום מסך של ההמלצה המקורית (WhatsApp)

**פירוט:**
נוספה המלצה שלישית למערך ההמלצות, ממתאם לקוחות מ-WeRAI ("בינה עסקית עם תוצאות אמיתיות לעסקים קטנים"). מקור ההמלצה: צילום מסך של הודעת WhatsApp. השדות שנוספו:
- `slug`: `"werai"`
- `clientName`: `"WeRAI | בינה עסקית עם תוצאות אמיתיות לעסקים קטנים"`
- `role`: `"מתאם לקוחות"`
- `shortQuote`: ציטוט קצר של המלצה — "מתוך ניסיון אמיתי בעבודה משותפת על פרויקט ללקוח עסקי. אמיר יודע להקשיב, להבין בדיוק מה צריך, ולבצע מהר… והכי חשוב בעיניי — יש לו הבנה של צד המשתמש, ורואים את זה בתוצאה."
- `screenshot`: `"/testimonials/feedback-werai.png"`
- `fileName`: `"client_feedback_003.png"` (ממשיך את רצף המספור של ההמלצות הקודמות)

ליישום מחדש: להוסיף את האובייקט בסוף המערך `testimonials` ב-`client/src/lib/testimonials.ts`, ולשמור את צילום המסך בנתיב `client/public/testimonials/feedback-werai.png`.

## [2026-04-15] עדכון קישור Landing Page של פרויקט MentorOS

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) החלפת ה-`demo` של פרויקט mentoros לקישור הלנדינג פייג' החדש

**פירוט:**
בפרויקט MentorOS הוחלף הערך של השדה `demo` מקישור ל-artifact ישן ב-claude.ai לכתובת הלנדינג פייג' החדשה: `https://mentorai-k5y0.onrender.com/?home=1`. ה-`demoLabel` נשאר "Landing Page". לצורך יישום מחדש: ב-`client/src/lib/projects.ts`, באובייקט הפרויקט עם `slug: "mentoros"`, יש לעדכן את שדה ה-`demo` לערך הנ"ל.

## [2026-04-10] הוספת פרויקט MentorOS לפורטפוליו

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) הוספת פרויקט mentoros כראשון במערך הפרויקטים

**פירוט:**
פרויקט חדש — MentorOS, מנטור אישי מבוסס AI עם זיכרון ארוך טווח. הפרויקט נוסף כראשון ברשימת הפרויקטים בדף הבית. כולל: תיאור קצר ומורחב, סטאק טכנולוגי (Next.js, TypeScript, Tailwind CSS, FastAPI, PostgreSQL, pgvector, Google Gemini API, OpenAI Embeddings, Zustand, React Query), דיאגרמת ארכיטקטורה ב-Mermaid, 7 אתגרים טכניים (חיפוש סמנטי, ניהול מודלים מרובים, זיהוי סתירות, זיהוי לולאות, אבטחת auth, ביצועי רקע, RTL-first UI) ו-11 פיצ'רים עיקריים (צ'אט מנטורינג, חילוץ זיכרונות, לולאות חשיבה, ניתוח החלטות, Deep Dive, ייבוא שיחות, רפלקציה שבועית, פרופיל זהות, Quality Guard, מערכת בטיחות, Prompt Lab). תמונת כרטיס וסקרינשוטים טרם נוספו — יש להוסיף ידנית כשיהיו זמינים.

## [2026-04-03] תמונת תצוגה מקדימה (OG Image) לשיתוף בפייסבוק

**קבצים שהשתנו:**
- `client/public/og-preview.png` — (נוסף) תמונת OG בגודל 1200x630 בסגנון טרמינל עם תמונת פרופיל, שם, תפקיד וטכנולוגיות
- `client/index.html` — (שונה) עדכון תגיות og:image ו-twitter:image להצביע על og-preview.png, הוספת og:image:width, og:image:height, og:image:type

**פירוט:**
נוצרה תמונת תצוגה מקדימה ייעודית לשיתוף ברשתות חברתיות (פייסבוק, טוויטר וכו'). התמונה בגודל 1200x630 פיקסלים (הגודל המומלץ של פייסבוק) ומעוצבת בסגנון הטרמינל של האתר — רקע כהה עם קווי רשת, תמונת הפרופיל בצד שמאל עם מסגרת ירוקה, ובצד ימין השם, תפקיד (Automation Developer), רשימת טכנולוגיות ושורת טרמינל. ב-index.html עודכנו תגיות og:image ו-twitter:image להצביע על התמונה החדשה, ונוספו תגיות og:image:width, og:image:height ו-og:image:type לשיפור התצוגה המקדימה.

## [2026-03-27] הוספת פוסט בלוג — מדריך ליצירת בוט טרמינל לטלגרם

**קבצים שהשתנו:**
- `client/src/pages/BlogPost.tsx` — (שונה) הוספת פוסט חדש עם slug `telegram-terminal-bot-guide`
- `client/src/pages/Home.tsx` — (שונה) הוספת כרטיס הפוסט למערך `blogPosts` (ראשון ברשימה)

**פירוט:**
פוסט בלוג חדש — מדריך מקיף ליצירת בוט טלגרם שמשמש כטרמינל מרחוק. המדריך כולל: שלד הבוט עם בדיקת הרשאות, הרצת פקודות shell עם allowlist, הרצת קוד Python עם שמירת מצב בין הרצות, ניהול סשנים לכל צ'אט, רשימת פקודות מלאה (sh/py/js/java/allow/deny ועוד), שכבות אבטחה (timeout, חיתוך פלט, ניקוי Unicode, הרצה מבודדת ב-Docker), פריסה עם Dockerfile ו-GitHub Actions, פיצ'רים מתקדמים (inline mode, מקלדות אינטראקטיביות, דיווח פעילות ל-MongoDB), ופתרון בעיות נפוצות. הפוסט נוסף כראשון ברשימת הבלוגים בדף הבית.

## [2026-03-27] הוספת פרויקט "שגרה בחוסר שגרה" לפורטפוליו

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) הוספת פרויקט routine-anchors למערך הפרויקטים

**פירוט:**
פרויקט חדש — אפליקציית ווב אינטראקטיבית לבניית עוגני שגרה יומיים לילדים בתקופות חוסר ודאות. הפרויקט שונה מהשאר (TypeScript full-stack עם React, tRPC, MySQL, dnd-kit) ומציג רוחב טכנולוגי. כולל: תיאור, סטאק טכנולוגי, דיאגרמת Mermaid, אתגרים, פיצ'רים, קישור לדמו ולריפו. סקרינשוטים צריכים להישמר ידנית ב-`client/public/projects/` עם השמות: routine_home.jpg, routine_my_day.jpg, routine_activities.jpg, routine_evening_chat.jpg, routine_parent_guide.jpg.
## [2026-03-26] הוספת Meta Tags ו-Open Graph לתצוגה מקדימה ברשתות חברתיות

**קבצים שהשתנו:**
- `client/index.html` — (שונה) הוספת תגיות meta, Open Graph ו-Twitter Card
- `render.yaml` — (שונה) הוספת משתנה סביבה VITE_SITE_URL

**פירוט:**
הוספת תגיות מטא לדף הראשי כדי שקישורים לאתר יציגו תצוגה מקדימה יפה כשמשתפים אותם ברשתות חברתיות (וואטסאפ, טלגרם, לינקדאין, טוויטר וכו').

שינויים ב-`index.html`:
- שפת הדף שונתה מ-`en` ל-`he` (בלי `dir="rtl"` גלובלי — הקומפוננטות מנהלות כיוון RTL/LTR ברמת האלמנט)
- כותרת הדף שונתה ל-"אמיר בירון | Automation Developer"
- תיאור עודכן לעברית
- נוספו תגיות `author` ו-`keywords`
- נוספו תגיות Open Graph: `og:type`, `og:title`, `og:description`, `og:image`, `og:url`, `og:locale`, `og:site_name`
- נוספו תגיות Twitter Card: `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`
- תמונת התצוגה המקדימה: `developer_profile_sketch.png` (קיימת ב-public)
- כתובות מוחלטות (לתמונה ול-URL) משתמשות במשתנה `%VITE_SITE_URL%` שמוחלף בזמן build

ב-`render.yaml` נוסף `VITE_SITE_URL` — יש לעדכן את הערך לדומיין האמיתי של האתר.

תוקן גם באג קטן: תו `>` מיותר בסוף תגית הפונט.

---

## [2026-03-26] הוספת favicon בסגנון טרמינל

**קבצים שהשתנו:**
- `client/public/favicon.ico` — (נוסף) favicon בגדלים 16/32/48
- `client/public/favicon.png` — (נוסף) favicon 32x32 PNG לדפדפנים מודרניים
- `client/public/apple-touch-icon.png` — (נוסף) אייקון 180x180 לאייפון
- `client/index.html` — (שונה) הוספת תגיות link ל-favicon

**פירוט:**
נוצר favicon עם הסימן `>_` (טרמינל) בירוק (#00ff41) על רקע כהה (#0d0208) — תואם לשפה העיצובית של הסייט. נוסף בפורמטים ico, png ו-apple-touch-icon. תגיות link נוספו ל-index.html.

---

## [2026-03-26] שינוי כותרת ראשית מ-Bot Developer ל-Automation Developer

**קבצים שהשתנו:**
- `client/src/pages/Home.tsx` — (שונה) כותרת ראשית שונתה ל-AUTOMATION DEVELOPER, תת-כותרת עודכנה בהתאם

**פירוט:**
הכותרת הראשית בהירו שונתה מ-"BOT DEVELOPER" ל-"AUTOMATION DEVELOPER" כדי לשקף בצורה רחבה ומדויקת יותר את תחום העבודה (בוטים, סריקות, אוטומציות). תת-הכותרת עודכנה מ-"מפתח בוטים ופתרונות אוטומציה חכמה" ל-"מפתח אוטומציות, בוטים ופתרונות חכמים".

---

## [2026-03-22] הסרת דיאגרמות ASCII מפוסט סורק אתרים

**קבצים שהשתנו:**
- `client/src/pages/BlogPost.tsx` — (שונה) הסרת 2 בלוקי קוד ASCII art והחלפתם בטקסט inline

**פירוט:**
שני בלוקי קוד עם דיאגרמות ASCII (פיפליין Scrape→Notify ועץ סינון raw posts) הוצגו עם טקסט בהיר על רקע לבן — מה שגרם לבעיית קריאות. הבלוקים הוסרו והוחלפו בטקסט רגיל מעוצב (bold) שמעביר את אותו מידע בצורה קריאה.

---

## [2026-03-22] הוספת פוסט בלוג — מדריך סריקת אתרים עם התראות טלגרם

**קבצים שהשתנו:**
- `client/src/pages/BlogPost.tsx` — (שונה) הוספת פוסט בלוג חדש `web-scraper-telegram-alerts` עם מדריך מקוצר לבניית סורק אתרים
- `client/src/pages/Home.tsx` — (שונה) הוספת כרטיס הבלוג החדש בראש רשימת הפוסטים בדף הבית

**פירוט:**
פוסט בלוג חדש בעברית — "איך לבנות סורק אתרים עם התראות טלגרם — מדריך מהשטח".
המדריך מכסה: ארכיטקטורת pipeline (scrape → dedup → filter → classify → notify), בחירת טכנולוגיית סריקה (requests vs Playwright), גלילה חכמה עם מעקב לפי תוכן, פיפליין סינון מהזול ליקר, dedup רב-שכבתי עם content hash יציב, סיווג AI בבאצ'ים עם fallback, ניהול זיכרון ב-VM קטן, טעויות נפוצות ופתרונות, ו-10 עקרונות זהב לסיכום.
הפוסט קוצר ממדריך מקיף של ~1500 שורות לגרסה ממוקדת שמתאימה לפורמט בלוג.

---

## [2026-03-16] הוספת סוכן AI לפרויקט CodeKeeper

**קבצים שהשתנו:**
- `client/src/pages/AskAI.tsx` — (נוסף) עמוד צ'אט עם סוכן AI על פרויקט CodeKeeper
- `server/index.ts` — (שונה) הוספת endpoint `POST /api/ask-ai` עם Gemini 2.5 Flash
- `client/src/App.tsx` — (שונה) הוספת route `/project/codekeeper/ask-ai` עם lazy loading
- `client/src/pages/ProjectPage.tsx` — (שונה) הוספת כפתור "Ask AI" בעמוד CodeKeeper (header + footer)
- `client/src/pages/Home.tsx` — (שונה) הוספת כפתור "Ask AI about CodeKeeper" בכרטיס CodeKeeper בדף הבית
- `package.json` — (שונה) הוספת תלות `@google/generative-ai`
- `docs/CodeBot_Features_Summary.md` — (נוסף) מסמך ידע מפורט על CodeKeeper (ה-knowledge base של הסוכן)

**פירוט:**

### סוכן AI — עמוד צ'אט (AskAI.tsx)
- עמוד צ'אט בסגנון טרמינל עם היסטוריית שיחה
- הודעת פתיחה עם הצעות לשאלות ("מה הפרויקט עושה?", "איזה טכנולוגיות?", "מה האתגר הגדול ביותר?")
- שליחה עם Enter, תמיכה ב-Shift+Enter לשורות חדשות
- אנימציות כניסה (Framer Motion) להודעות
- אינדיקטור טעינה בזמן המתנה לתשובה
- עיצוב: הודעות משתמש בירוק, תשובות AI בחלון טרמינל

### שרת — API Endpoint (server/index.ts)
- `POST /api/ask-ai` — מקבל `message` ו-`history` (היסטוריית שיחה)
- משתמש ב-Gemini 2.5 Flash דרך `@google/generative-ai`
- טוען את `docs/CodeBot_Features_Summary.md` כ-knowledge base
- System Prompt מפורט שמנחה את הסוכן: לא להעתיק רשימות ארוכות, להדגיש חשיבה שורשית, להתאים לקהל (טכני/עסקי), טון מקצועי וצנוע
- Rate limiting: 10 בקשות לדקה לכל IP

### כפתורי "Ask AI"
- בעמוד CodeKeeper (header + footer): כפתור "Ask AI" / "Ask AI about CodeKeeper"
- בכרטיס CodeKeeper בדף הבית: כפתור "Ask AI about CodeKeeper" מתחת לכפתורי Details ו-Demo
- הכפתורים מופיעים **רק** בפרויקט CodeKeeper (תנאי `project.slug === "codekeeper"`)

### הגדרה נדרשת
יש להגדיר משתנה סביבה בשרת:
- `GEMINI_API_KEY` — מפתח API של Google Gemini

---

## [2026-03-16] הוספת קובץ README.md

**קבצים שהשתנו:**
- `README.md` — (נוסף) קובץ README לפרויקט

**פירוט:**
נוסף קובץ README.md שמתאר את הפרויקט: סקירה כללית, Tech Stack, הוראות התקנה והרצה, סקריפטים זמינים, ומבנה הפרויקט.

---

## [2026-03-14] הוספת המלצה שנייה (לקוח עסקי — מערכת ניהול משלוחים)

**קבצים שהשתנו:**
- `client/src/lib/testimonials.ts` — (שונה) הוספת המלצה שנייה למערך
- `SKILL.md` — (שונה) הוספת תיעוד סקשן המלצות, עמוד פירוט המלצה, ועדכון routing

**פירוט:**

### המלצה חדשה (testimonials.ts)
נוספה המלצה שנייה למערך `testimonials`:
- **slug**: `delivery-system`
- **clientName**: `[לקוח עסקי] | מערכת ניהול משלוחים (WhatsApp & Telegram)`
- **shortQuote**: "אני ממליץ בחום על אמיר חיים. אדם מקצועי, אמין ונעים לעבוד איתו… הוא מביא איתו יכולת מצוינת לפתור בעיות בצורה יעילה וחכמה."
- **fileName**: `client_feedback_002.png`
- **screenshot**: `/testimonials/feedback-delivery-system.png`

**חשוב:** יש להעלות את צילום המסך של ההמלצה ל-`client/public/testimonials/feedback-delivery-system.png`

---

## [2026-03-14] עדכון כרטיס המלצה + תיקון באג RTL בשלוש נקודות + Escape ב-Lightbox

**קבצים שהשתנו:**
- `client/src/lib/testimonials.ts` — (שונה) עדכון clientName ו-role, הסרת fullQuote, תיקון שלוש נקודות
- `client/src/pages/Home.tsx` — (שונה) שינוי סימן — ל-> בפרטי לקוח, הסתרת role ריק
- `client/src/pages/TestimonialPage.tsx` — (שונה) הוספת Escape key ל-Lightbox, הסתרת role ריק

**פירוט:**

### עדכון פרטי ההמלצה (testimonials.ts)
- `clientName` שונה מ-"לקוחה — אתר סדר יום למשפחות" ל-"[מיזם חברתי] | אתר שגרה לזמני חירום"
- `role` רוקן (מחרוזת ריקה) — לא מוצג יותר
- שדה `fullQuote` הוסר מה-interface ומהנתונים (לא היה בשימוש באף קומפוננטה)
- שלוש נקודות `...` הוחלפו בתו ellipsis יחיד `…` (U+2026) כדי למנוע באג RTL שבו הנקודות זזות ונדבקות למילה הבאה

### עדכון כרטיס בדף הבית (Home.tsx)
- סימן `—` לפני שם הלקוח הוחלף ב-`>` (כסגנון טרמינל)
- שורת `role` מוסתרת אם ריקה (תנאי על `testimonial.role`)

### Escape key ב-Lightbox (TestimonialPage.tsx)
- נוסף `useEffect` עם `keydown` listener שסוגר את ה-Lightbox בלחיצה על Escape
- התנהגות זהה ל-Lightbox הקיים ב-`ProjectPage.tsx`
- שורת role מוסתרת אם ריקה

---

## [2026-03-14] הוספת סקשן המלצות (Testimonials) עם דף פירוט לצילום מסך

**קבצים שהשתנו:**
- `client/src/lib/testimonials.ts` — (נוסף) מודל נתונים להמלצות עם ההמלצה הראשונה
- `client/src/pages/TestimonialPage.tsx` — (נוסף) עמוד פירוט המלצה — מציג צילום מסך בסגנון טרמינל
- `client/src/pages/Home.tsx` — (שונה) הוספת סקשן המלצות בין פרויקטים לכישורים
- `client/src/App.tsx` — (שונה) הוספת route `/testimonial/:slug` עם lazy loading

**פירוט:**

### סקשן המלצות בדף הבית (Home.tsx)
- כותרת בסגנון טרמינל: `$ cat testimonials.log` עם אייקון `MessageSquareQuote`
- כותרת משנה: "מה הלקוחות אומרים"
- כרטיסים בעיצוב `terminal-window` עם:
  - שם קובץ ב-header (למשל `client_feedback_001.png`)
  - ציטוט קצר ועוצמתי בגרשיים מעוצבות בצבע accent
  - פרטי לקוח (שם + תפקיד)
  - כפתור בסגנון: `Open_Attachment.exe` שמנווט לדף הפירוט
- הסקשן ממוקם בין פרויקטים לכישורים, עם רקע `bg-card/50`

### עמוד פירוט המלצה (TestimonialPage.tsx)
- **לא מכיל כפילות של הטקסט!** במקום זה, מציג:
  - חלון טרמינל עם שם הקובץ ב-header
  - הודעות מערכת: `[System]: Fetching client_feedback_001.png... Success.` + `Rendering attachment... Done.`
  - צילום המסך המקורי של ההמלצה (קליקבילי — נפתח ב-Lightbox)
  - כיתוב מתחת: `[Source]: שם הלקוח — תפקיד`
- Lightbox עם AnimatePresence (כמו בגלריית פרויקטים)
- Lazy loaded עם Suspense

### מודל נתונים (testimonials.ts)
כל המלצה מכילה: `slug`, `clientName`, `role`, `shortQuote` (לכרטיס), `screenshot` (נתיב לתמונה), `fileName` (שם קובץ מוצג)

### הוספת המלצה חדשה
להוספת המלצה חדשה יש להוסיף אובייקט למערך `testimonials` ב-`testimonials.ts` ולהעלות את צילום המסך ל-`client/public/testimonials/`

**חשוב:** יש להעלות את צילום המסך של ההמלצה הראשונה ל-`client/public/testimonials/feedback-routine-app.png`

---

## [2026-03-14] תיקוני עיצוב בבלוגים, ניווט בין עמודים, ותיקון באגים ויזואליים

**קבצים שהשתנו:**
- `client/src/pages/BlogPost.tsx` — (שונה) תיקוני תוכן Markdown + הוספת footer עם ניווט
- `client/src/blog-styles.css` — (שונה) תיקון ניראות קוד, הוספת סגנון טבלאות RTL
- `client/src/pages/ProjectPage.tsx` — (שונה) שינוי "חזרה לפורטפוליו" לאנגלית + הוספת כפתור "פרויקט הבא"
- `client/src/pages/Home.tsx` — (שונה) תיקון שורה ריקה מעל terminal header בכרטיסי פרויקטים ובלוגים
- `SKILL.md` — (שונה) עדכון תיאור עמוד בלוג ועמוד פרויקט

**פירוט:**

### תיקוני עיצוב בבלוגים (BlogPost.tsx + blog-styles.css)
1. **כותרת כפולה** — הכותרת הופיעה פעמיים (ב-h1 של הקומפוננטה + כ-`# Title` ב-Markdown). הוסרה השורה `# Title` מתחילת התוכן בשני הפוסטים: "WhatsApp Bot" ו-"Telegram Bot Sync"
2. **פסקאות בפונט ירוק גדול** — טקסטים שהופיעו מיד אחרי בלוקי קוד (```) בלי שורה ריקה נפרסו כחלק מהכותרת/קוד. נוספו שורות ריקות אחרי כל ``` רלוונטי (8 מקומות בסה"כ)
3. **טקסט בבלוקי קוד כמעט בלתי נראה** — חוזקו סלקטורים ב-CSS עם `!important` כדי לדרוס סגנונות של Streamdown: `color: #e2e8f0 !important` על `pre code` וכל ה-spans שבתוכו
4. **טבלת סיכום לא מיושרת** — נוסף CSS לטבלאות: `text-align: right`, borders, רקע לכותרות, וצבעים מותאמים
5. **טקסט בתוך טבלה** — הפסקה "הגישה הזאת עובדת מצוין..." הופרדה מהטבלה ע"י הוספת שורה ריקה

### ניווט בתחתית בלוגים (BlogPost.tsx)
- נוסף footer בתחתית כל פוסט בלוג עם:
  - הצעות ל-2 הבלוגים האחרים (כרטיסי terminal-window קליקביליים)
  - כפתור "Back to Portfolio"

### שינויים בעמוד פרויקט (ProjectPage.tsx)
- טקסט "חזרה לפורטפוליו" שונה ל-"Back to Portfolio" (בשני המקומות — header ו-footer)
- נוסף כפתור "פרויקט הבא" בתחתית — מציג את הפרויקט הבא ברשימה (מעגלי)

### תיקון באג בכרטיסי פרויקטים ובלוגים (Home.tsx)
- כרטיסי Card של shadcn/ui כוללים `py-6 gap-6` ברירת מחדל, שיצר שורה ריקה מעל ה-terminal-header. נוסף `!py-0 !gap-0` לדרוס את ברירת המחדל

---

## [2026-03-14] הוספת קובץ SKILL.md — מדריך לבניית פורטפוליו בסגנון Terminal Aesthetic

**קבצים שהשתנו:**
- `SKILL.md` — (נוסף) קובץ Skill מפורט שמלמד Claude לבנות פורטפוליו דומה

**פירוט:**
נוצר קובץ `SKILL.md` שמכיל הנחיות מלאות ל-Claude לבניית פורטפוליו חדש באותו סגנון עיצוב — Terminal Aesthetic / Cyberpunk Retro-Futuristic. הקובץ כולל:

1. **Tech Stack** — רשימת כל הטכנולוגיות והפקג'ים הנדרשים (React 19, Tailwind 4, Framer Motion, wouter, shadcn/ui, Mermaid, Streamdown, Sonner)
2. **Design System** — פלטת צבעים מלאה (matrix green, cyan, neon pink), טיפוגרפיה (JetBrains Mono), CSS effects (scanlines, neon-glow, cursor-blink, neon-border)
3. **Terminal Window Component** — מבנה ה-CSS של חלון הטרמינל (header עם 3 dots, border, background)
4. **כל הסקשנים בפירוט** — Hero, About, Projects, Skills Matrix, Blog, Contact, Footer — כולל מבנה HTML/JSX, classes, אנימציות, ודאטה מודלים
5. **עמוד פרויקט מפורט** — גלריית צילומי מסך עם Lightbox, Features/Challenges, דיאגרמת Mermaid
6. **עמוד בלוג** — רינדור Markdown בסגנון טרמינל
7. **Responsive Design** — טבלת breakpoints ו-grid layouts
8. **Contact Form** — הנחיה שהמשתמש צריך לחבר בעצמו (EmailJS, Formspree, Telegram Bot API, או Custom API)
9. **הנחיות ליצירת תמונות** — פרומפטים מוכנים ל-Nano Banana בסגנון cyberpunk מותאם, כולל:
   - Hero background, Skills background, Profile image
   - תבנית פרומפט לכל סוג פרויקט (chatbot, data/scraping, dev tools, learning, builder)
   - הנחיה ל-Claude להציג בסוף הפלט "Step 2 Card" עם כל הפרומפטים הממוספרים

---

## [2026-03-14] הסרת כפתור Download CV והוספת Node.js לכישורי Backend

**קבצים שהשתנו:**
- `client/src/pages/Home.tsx` — (שונה) הסרת כפתור Download CV מטופס יצירת קשר, הוספת Node.js לרשימת כישורי Backend

**פירוט:**
1. הוסר כפתור "Download CV" מאזור טופס יצירת קשר (כולל ה-import של אייקון Download מ-lucide-react).
2. נוסף "Node.js" כפריט ראשון ברשימת הכישורים של קטגוריית Backend (לפני Flask, FastAPI וכו').

---

## [2026-03-14] הוספת תמונות כרטיס לפרויקטים AI Business Bot ו-FB Leads Scanner

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) הוספת URL לשדה `image` בשני הפרויקטים

**פירוט:**
לשני הפרויקטים שהיו ללא תמונת כרטיס (שדה `image` ריק) נוספו תמונות מ-CloudFront:
- **FB Leads Scanner** — `https://d2xsxph8kpxj0f.cloudfront.net/.../fb-leads-scanner-....webp`
- **AI Business Bot** — `https://d2xsxph8kpxj0f.cloudfront.net/.../ai-business-bot-....webp`

התמונות מוצגות בכרטיסי הפרויקטים בדף הבית במקום ה-placeholder (אייקון Code2).

---

## [2026-03-14] שדרוג טופס יצירת קשר — שליחה דרך Telegram במקום mailto

**קבצים שהשתנו:**
- `server/index.ts` — (שונה) הוספת endpoint `POST /api/contact` שמפרקסי ל-Telegram Bot API
- `client/src/pages/Home.tsx` — (שונה) החלפת mailto ב-fetch לשרת + UI עם סטטוסים

**פירוט:**
טופס יצירת הקשר שונה מגישת mailto (שפותחת אפליקציית מייל) לשליחה ישירה דרך Telegram Bot API:

### שרת (server/index.ts)
- נוסף `express.json()` middleware לפרסור JSON
- נוסף endpoint `POST /api/contact` שמקבל `email` ו-`message`, ושולח הודעה מפורמטת ב-Markdown ל-Telegram דרך Bot API
- הטוקן וה-Chat ID נקראים ממשתני סביבה: `TELEGRAM_BOT_TOKEN` ו-`TELEGRAM_CHAT_ID`
- טיפול בשגיאות: 400 לחוסר שדות, 500 לחוסר קונפיגורציה, 502 לכשל בשליחה

### לקוח (Home.tsx)
- `handleContactSubmit` שונה מ-`mailto:` ל-`fetch("/api/contact", ...)` עם async/await
- נוסף state `contactStatus` עם 4 מצבים: `idle`, `sending`, `success`, `error`
- הכפתור משנה טקסט לפי הסטטוס: `> Send Message` → `> SENDING...` → `> SENT!`
- הכפתור מושבת בזמן שליחה (`disabled`)
- נוספו שורות סטטוס בסגנון טרמינל מתחת לכפתורים:
  - הצלחה (ירוק): `[System]: Transmission complete. Message delivered to secure channel.`
  - שגיאה (ורוד): `[System]: Transmission failed. Try again or use Telegram directly.`
- הסטטוס מתאפס אחרי 4 שניות
- אייקון הכפתור שונה מ-Mail ל-Send

### הגדרה נדרשת
יש להגדיר 2 משתני סביבה בשרת:
- `TELEGRAM_BOT_TOKEN` — טוקן של בוט טלגרם (מ-BotFather)
- `TELEGRAM_CHAT_ID` — מזהה הצ'אט שאליו ישלחו ההודעות

---

## [2026-03-14] הוספת תמונת פרופיל לסקשן אודות

**קבצים שהשתנו:**
- `client/src/pages/Home.tsx` — (שונה) הוספת תמונת פרופיל בסקשן `$ whoami --verbose`
- `client/public/developer_profile_sketch.png` — (נוסף) תמונת פרופיל סקיצה בעט כחול

**פירוט:**
נוספה תמונת פרופיל בתוך חלון הטרמינל של סקשן האודות, מעל הטקסט. התמונה מוצגת עם:
- מסגרת דקה בצבע primary עם glow effect (box-shadow)
- גודל 48x48 (w-48 h-48) עם object-cover ופינות מעוגלות
- כיתוב בסגנון טרמינל מתחת: `[System]: Rendering developer_profile_sketch.png... Success.`
- התמונה ממורכזת (flex items-center) עם dir="ltr" כדי שהכיתוב יישאר LTR

**חשוב:** יש להעלות את קובץ התמונה ל-`client/public/developer_profile_sketch.png`

---

## [2026-03-14] החלפת פוסט בלוג — סנכרון Telegram Bot ו-Web App במקום Broadcast

**קבצים שהשתנו:**
- `client/src/pages/BlogPost.tsx` — (שונה) הוחלף הפוסט `telegram-broadcast-rate-limiting` בפוסט חדש `telegram-bot-webapp-sync`
- `client/src/pages/Home.tsx` — (שונה) עדכון כותרת, תקציר ו-slug של כרטיס הבלוג

**פירוט:**
הפוסט הישן "איך לשלוח הודעה לאלפי משתמשים בלי שטלגרם יחסום אתכם" (Rate Limiting ו-Broadcast) הוחלף בפוסט חדש לגמרי:

- **כותרת חדשה:** "סנכרון בזמן אמת בין Telegram Bot ל-Web App — ואיך מאמתים משתמשים בצורה מאובטחת"
- **Slug חדש:** `telegram-bot-webapp-sync` (במקום `telegram-broadcast-rate-limiting`)
- **תוכן** — שני חלקים עיקריים:
  1. **סנכרון** — Single Source of Truth עם MongoDB משותף, שכבת Repository אחידה, cache invalidation
  2. **אימות** — Telegram Login Widget עם אימות HMAC-SHA256, וטוקן חד-פעמי מהבוט עם תפוגה של 5 דקות
- כולל דיאגרמות ארכיטקטורה, דוגמאות קוד Python (Flask + MongoDB), וטיפים למימוש

---

## [2026-03-14] תיקוני עיצוב ו-UX בעמודי בלוג

**קבצים שהשתנו:**
- `client/src/pages/BlogPost.tsx` — (שונה) יישור RTL לכותרות, scroll to top, שינוי פורמט תאריכים
- `client/src/pages/Home.tsx` — (שונה) שינוי פורמט תאריכים בכרטיסי בלוג
- `client/src/blog-styles.css` — (שונה) הקטנת גודל פונט לפסקאות, שיפור ניראות בלוקי קוד

**פירוט:**
1. **תאריך פוסט WhatsApp** — שונה מ-2026-01-20 ל-14-03-2026
2. **פורמט תאריכים** — כל התאריכים בבלוגים שונו מ-YYYY-MM-DD ל-DD-MM-YYYY (בשני הקבצים BlogPost.tsx ו-Home.tsx)
3. **יישור כותרות RTL** — הכותרת הראשית של כל פוסט בלוג (h1) מיושרת עכשיו לימין עם `dir="rtl"` על ה-wrapper
4. **Scroll to top** — נוסף `useEffect` עם `window.scrollTo(0, 0)` בטעינת עמוד בלוג, כדי שהדף יפתח מלמעלה
5. **הקטנת פונט** — גודל הפונט של פסקאות ורשימות בבלוג הוקטן ל-`0.925rem`
6. **הסרת סקשן** — הוסר הסקשן "למה בוט WhatsApp?" מתחילת הפוסט (מובן מאליו)
7. **ניראות בלוקי קוד** — בלוקי קוד ללא שפה (דיאגרמות, מבנה פרויקט) שינו צבע מ-`var(--foreground)` ל-`#e2e8f0` כדי להיות קריאים יותר

---

## [2026-03-14] שכתוב מלא של פוסט הבלוג על בוט WhatsApp

**קבצים שהשתנו:**
- `client/src/pages/BlogPost.tsx` — (שונה) החלפת תוכן הפוסט `whatsapp-bot-python-guide` + עדכון כותרת
- `client/src/pages/Home.tsx` — (שונה) עדכון כותרת ותקציר של כרטיס הבלוג

**פירוט:**
הפוסט הקודם היה מדריך בסיסי לבניית בוט WhatsApp עם PyWa. הוחלף בפוסט מעמיק שמכסה ארכיטקטורת פרודקשן מלאה:

- **כותרת חדשה:** "איך לבנות בוט WhatsApp שעובד כמו מוצר אמיתי"
- **תוכן חדש לגמרי** — 10 פרקים שמכסים: Webhook Handler עם idempotency, State Machine לניהול שיחות, Provider Pattern לשליחת הודעות, Transactional Outbox, Row-Level Locking, אבטחה (ולידציה, PII masking, rate limiting), Middleware Stack, טיפול בכפתורים ופורמטים, ניתוב לפי תפקידים, ובדיקת None
- **דוגמאות קוד** — Python + FastAPI עם דפוסים כמו Circuit Breaker, exponential backoff, guard functions
- **תקציר בדף הבית** עודכן בהתאם

---

## [2026-03-14] עדכון תוכן פרויקטים — CodeKeeper, MarkdownBot, תיקון תמונות

**קבצים שהשתנו:**
- `client/src/lib/projects.ts` — (שונה) עדכון תיאורים, פיצ'רים, צילומי מסך ומספר שיעורים

**פירוט:**

### CodeKeeper
- **תיאור מורחב** — עודכן הניסוח: שם בעברית (קודלי), הוספת יכולת יצירת ריפו מ-ZIP, הסרת "ניהול קבצים גדולים" ו"מערכת Bookmarks"
- **רשימת פיצ'רים** — הוחלפה לגמרי ברשימה חדשה: תצוגת מארקדאון, תוכן עניינים צף, פתקים דביקים עם תזכורות פוש, מערכת סימניות, חיפוש סמנטי AI, דשבורד היסטוריה, בונה ערכות נושא, "האוספים שלי", ייצוא ל-Gist/Pastebin, גיבוי ל-Google Drive
- **צילומי מסך** — 2 תמונות Chrome (203519, 203916) שהיו בטעות ב-FB Leads Scanner הועברו ל-CodeKeeper (סה"כ 4 צילומים)

### FB Leads Scanner
- **צילומי מסך** — הוסרו 2 תמונות שלא שייכות לפרויקט (נשארו 2 צילומים)

### MarkdownBot
- **מספר שיעורים** — תוקן מ-"15+" ל-"43" בתיאור המורחב, ברשימת הפיצ'רים, ובדיאגרמת Mermaid

---

# Changelog — תיעוד שינויים

> קובץ זה מתעד שינויים **תוכניים** בפרויקט (תוכן, עיצוב, פיצ'רים) שבוצעו במהלך תקופת הפיתוח ב-Render.
> המטרה: לאפשר ל-Manus ליישם את כל השינויים האלה על הפרויקט המקורי בסיום התקופה.
> שינויי תשתית (Render, dev tooling) לא מתועדים כאן כי הם לא רלוונטיים ל-Manus.

---

## [2026-03-13] הוספת עמודי פרויקט מפורטים עם צילומי מסך ודיאגרמות ארכיטקטורה

**קבצים שהשתנו:**
- `client/src/pages/ProjectPage.tsx` — (נוסף) עמוד פרויקט מפורט חדש
- `client/src/App.tsx` — (שונה) הוספת route `/project/:slug`
- `client/src/pages/Home.tsx` — (שונה) הוספת slug לפרויקטים + כפתור Details
- `client/public/projects/` — (נוסף) 14 צילומי מסך של הפרויקטים
- `package.json` — (שונה) הוספת תלות `mermaid` לרינדור דיאגרמות

**פירוט:**

### עמוד פרויקט חדש (`ProjectPage.tsx`)
כל פרויקט מקבל עמוד מפורט ב-`/project/:slug` עם הסקשנים הבאים:
1. **Header** — כפתור חזרה + כפתורי Demo/Code
2. **Hero** — כותרת, תת-כותרת, תיאור מורחב, וטאגי טכנולוגיה
3. **צילומי מסך** — גלריית תמונות עם Lightbox (לחיצה מגדילה, ניווט בחצים/מקלדת)
4. **פיצ'רים ואתגרים** — שני terminal-windows זה לצד זה
5. **דיאגרמת ארכיטקטורה** — רינדור Mermaid בזמן אמת עם ערכת נושא כהה מותאמת
6. **Footer CTA** — כפתורי Demo/Code + חזרה

### שינויים בדף הבית
- כפתור "Code" בכרטיסי פרויקטים הוחלף בכפתור "Details" שמנווט לעמוד הפרויקט
- נוסף שדה `slug` לכל פרויקט

### מיפוי צילומי מסך לפרויקטים
- **CodeKeeper**: 2 צילומים (בוט טלגרם + תפריט GitHub)
- **ModularBot**: 2 צילומים (מסך פתיחה + תהליך יצירת בוט)
- **MarkdownBot**: 4 צילומים (שיעור + אימון + אפליקציית ווב × 2)
- **FB Leads Scanner**: 4 צילומים (דשבורד + תפריט + AI prompt + עיצוב)
- **AI Business Bot**: 2 צילומים (שיחת טלגרם + פאנל ניהול)

### דיאגרמות Mermaid
כל פרויקט מכיל דיאגרמת ארכיטקטורה מפושטת (מבוססת על תרשימים מלאים שסופקו). הרינדור נעשה client-side עם ספריית `mermaid` בערכת נושא כהה מותאמת לאסתטיקה של האתר.

---

## [2026-03-13] יישור RTL בסקשן Hero

**קבצים שהשתנו:**
- `client/src/pages/Home.tsx` — (שונה) שינוי כיוון הטקסט בחלון הטרמינל של ה-Hero ל-RTL

**פירוט:**
ה-div הפנימי של חלון הטרמינל ב-Hero (`~/portfolio/home`) היה מוגדר `text-left`, מה שגרם לטקסט העברי להיות מיושר לשמאל. שונה ל-`dir="rtl"` כדי שהתיאור בעברית יהיה מיושר לימין. אלמנטים באנגלית (פקודת `$ whoami`, טאגי טכנולוגיה, כפתורים) עוטפו ב-`dir="ltr"` כדי לשמור על הכיוון הנכון שלהם.

---

## [2026-03-13] יישור RTL לטקסטים בעברית + תרגום כותרות משנה

**קבצים שהשתנו:**
- `client/src/pages/Home.tsx` — (שונה) הוספת `dir="rtl"` לאלמנטים עם טקסט עברי + תרגום כותרות משנה + תיקון גובה כרטיסים

**פירוט:**
כל הטקסטים בעברית באתר היו מיושרים לשמאל (ברירת מחדל LTR). נוסף `dir="rtl"` לאלמנטים הבאים:
- פסקת תיאור ב-Hero ("מפתח בוטים ופתרונות אוטומציה חכמה")
- תוכן סקשן אודות (כל שלוש הפסקאות)
- תיאור כל פרויקט בכרטיסים
- תוכן כרטיסי בלוג (כותרת + תקציר, עם `dir="ltr"` על התאריך)
- כותרות משנה של כל הסקשנים

בנוסף, כותרות המשנה (subtitles) תורגמו לעברית:
- Projects: "פרויקטים נבחרים שמציגים מומחיות טכנית ופתרון בעיות"
- Skills: "שליטה טכנית לאורך כל מחסנית הפיתוח"
- Blog: "מאמרים טכניים ותובנות מעולם הפיתוח"
- Contact: "בואו נשתף פעולה על הפרויקט הבא שלכם"

תיקון נוסף: הוספת `h-full` לכרטיסי בלוג ולכרטיסי כישורים כדי שימלאו את גובה שורת ה-grid בצורה אחידה.

---

## [2026-03-13] הוספת סקשן אודות + אנימציות כניסה עם Framer Motion

**קבצים שהשתנו:**
- `client/src/pages/Home.tsx` — (שונה) הוספת סקשן אודות חדש + עטיפת כל הסקשנים באנימציות כניסה

**פירוט:**

### סקשן אודות
נוסף סקשן "אודות" חדש (`$ whoami --verbose`) בין ה-Hero לפרויקטים, בסגנון טרמינל עם `~/about.md` בכותרת החלון. מכיל 3 פסקאות קצרות:
1. (ירוק) סיפור התחלה — "התחלתי מבוטים לטלגרם, למדתי לבד, בניתי 60+ בוטים"
2. (ציאן) מה מניע אותי — "אוהב לראות תוצאות סופיות מרשימות ולקוחות מרוצים"
3. (ורוד) התמחות — "Python, בוטים, אוטומציה מקצה לקצה"

כל פסקה מתחילה ב-`>` בצבע שונה (primary/accent/destructive).

### אנימציות כניסה (Framer Motion)
נוספה קומפוננטת `FadeInSection` שמבצעת אנימציית fade-in + slide-up כשהאלמנט נכנס לתצוגה בגלילה. משתמשת ב-`whileInView` עם `once: true` כדי שהאנימציה תרוץ פעם אחת בלבד.

סקשנים שקיבלו אנימציה:
- **Hero** — אנימציית scale-in עדינה (0.95→1) בטעינת הדף
- **אודות** — fade-in לכותרת ולתוכן (עם delay קטן)
- **פרויקטים** — fade-in לכותרת + כל כרטיס עם delay מדורג (0.1s לכל כרטיס)
- **כישורים** — fade-in לכותרת + כל קטגוריה עם delay מדורג
- **בלוג** — fade-in לכותרת + כל פוסט עם delay מדורג
- **יצירת קשר** — fade-in לכותרת ולטופס

---

## [2026-03-11] הוספת 2 פרויקטים חדשים לפורטפוליו

**קבצים שהשתנו:**
- `client/src/pages/Home.tsx` — (שונה) הוספת פרויקטים חדשים + תמיכה בטקסט כפתור מותאם + placeholder לתמונה חסרה

**פירוט:**
נוספו 2 פרויקטים חדשים למערך הפרויקטים ב-Home.tsx:

1. **FB Leads Scanner** — בוט סריקת קבוצות פייסבוק ללידים + פאנל ווב. טכנולוגיות: Python, HTML, CSS, Automation. כפתור ראשי: "Landing Page" (במקום "Demo") עם קישור ל-https://amirbiron.github.io/Landing_FB_Lids/

2. **AI Business Bot** — בוט AI שעונה ללקוחות 24/7 ומציע תורים + פאנל ווב. טכנולוגיות: Python, HTML, CSS, Automation. כפתור Demo עם קישור ל-https://t.me/ai_business2U_bot. כפתור שני: "Landing Page" עם קישור ל-https://amirbiron.github.io/landing-page/

שינויים נוספים:
- נוסף שדה `demoLabel` אופציונלי לפרויקטים — אם קיים, מחליף את הטקסט "Demo" בכפתור
- נוסף שדה `repoLabel` אופציונלי לפרויקטים — אם קיים, מחליף את הטקסט "Code" ואת אייקון GitHub באייקון ExternalLink
- נוסף placeholder (אייקון Code2) לפרויקטים בלי תמונה במקום תמונה שבורה
