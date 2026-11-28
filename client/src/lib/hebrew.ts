/**
 * האם טקסט הוא "ברובו עברית", לפי הכלל שמתואר בפוסט markdown-rtl-hebrew (סעיף 4) וממומש ב-CodeKeeper.
 * משמש לבלוק טקסט שלם (rehype-rtl-code-blocks.ts), לקטע אחד בתוך שורת קוד (rtl-code-tokens.ts),
 * ולגדר פנימית בתוך בלוק עברי (rtl-inner-fences.ts).
 *
 * נספרים כל התווים בטווח U+0590 עד U+05FF (אותיות, ניקוד, מקף עברי, גרש וגרשיים) ואותיות לטיניות.
 * ספרות, רווחים ופיסוק לא נספרים, כדי שלא ידללו את היחס. התנאי הוא "גדול מ-30%", ולא רוב:
 * טקסט שבו 31% מהתווים שנספרים עבריים נחשב עברי.
 */
export const HEBREW_THRESHOLD = 0.3;

/**
 * כמה תווים עבריים וכמה תווים נספרים בכלל יש בטקסט. הספירה נפרדת מההחלטה, כמו ב-CodeKeeper
 * (letterCounts ב-webapp/static/js/utils/rtl-code.js): גדר פנימית נבדקת על טווח של שורות בתוך בלוק,
 * ולכן הספירה של כל שורה נסכמת פעם אחת. הספירות מצטרפות, כי ירידת שורה אינה נספרת.
 */
export function letterCounts(text: string): { hebrew: number; letters: number } {
  let hebrew = 0;
  let letters = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c >= 0x0590 && c <= 0x05ff) {
      hebrew++;
      letters++;
    } else if ((c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a)) {
      letters++;
    }
  }
  return { hebrew, letters };
}

/** ההחלטה עצמה, על ספירה של letterCounts. בלי תווים שנספרים בכלל, הטקסט לא עברי */
export function hebrewShareAboveThreshold(hebrew: number, letters: number): boolean {
  return letters > 0 && hebrew / letters > HEBREW_THRESHOLD;
}

export function isHebrewMajority(text: string): boolean {
  const { hebrew, letters } = letterCounts(text);
  return hebrewShareAboveThreshold(hebrew, letters);
}
