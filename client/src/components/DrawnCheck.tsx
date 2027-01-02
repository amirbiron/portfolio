/**
 * וי שמצויר פעם אחת כשהוא מופיע (keyframes workflow-check-draw ב-index.css). מי שביקש פחות תנועה
 * (prefers-reduced-motion) רואה אותו גמור מיד. הצבע הוא של הטקסט שסביבו, והגודל והעובי מגיעים ממי שמציג אותו.
 */
import { useReducedMotion } from "framer-motion";

export function DrawnCheck({
  className,
  strokeWidth = 3,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path
        d="m4 12.5 5 5L20 6.5"
        strokeDasharray="24"
        style={
          reduceMotion
            ? undefined
            : { animation: "workflow-check-draw 0.35s ease-out both" }
        }
      />
    </svg>
  );
}
