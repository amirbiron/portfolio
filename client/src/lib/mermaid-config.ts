import type { MermaidConfig } from "mermaid";

/**
 * ערכת הנושא הכהה של תרשימי Mermaid, משותפת לכל מקום שמצייר אותם: תרשים הארכיטקטורה בעמודי הפרויקטים
 * (ProjectPage.tsx) ובלוק mermaid בפוסטים (BlogPost.tsx). ברירת המחדל של Mermaid היא ערכה בהירה, ועל הרקע
 * השחור של האתר הקווים שלה כמעט לא נראים.
 */
export const mermaidConfig: MermaidConfig = {
  startOnLoad: false,
  theme: "dark",
  themeVariables: {
    primaryColor: "#00ff41",
    primaryTextColor: "#e0e0e0",
    primaryBorderColor: "#00ff41",
    lineColor: "#00f5ff",
    secondaryColor: "#1a1a2e",
    tertiaryColor: "#0d0d1a",
    background: "#0d0d1a",
    mainBkg: "#1a1a2e",
    nodeBorder: "#00ff41",
    clusterBkg: "#1a1a2e",
    clusterBorder: "#00f5ff",
    titleColor: "#00ff41",
    edgeLabelBackground: "#1a1a2e",
  },
};
