import type { ReactNode } from "react";
import type { IconName } from "../types";

const shapes: Record<IconName, ReactNode> = {
  spark: (
    <path d="M12 3.5l1.8 4.7 4.7 1.8-4.7 1.8L12 16.5l-1.8-4.7L5.5 10l4.7-1.8z" />
  ),
  check: <path d="M4.5 12.6l4.8 4.7L19.5 6.9" />,
  chevronLeft: <path d="M14.5 5.5L8 12l6.5 6.5" />,
  chevronRight: <path d="M9.5 5.5L16 12l-6.5 6.5" />,
  arrowRight: <path d="M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5" />,
  refresh: (
    <>
      <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
      <path d="M19.5 4.5v4.8h-4.8" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4.5l8.5 15h-17z" />
      <path d="M12 10v4.2M12 16.7v.4" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.6M12 7.8v.5" />
    </>
  ),
  trash: <path d="M4.5 7.5h15M9.5 7.5V5h5v2.5M6.5 7.5l1 12.5h9l1-12.5" />,
  undo: (
    <>
      <path d="M4.5 10.5a7.5 7.5 0 1 1 2.2 8.9" />
      <path d="M4.5 5v5.5H10" />
    </>
  ),
  x: <path d="M6 6l12 12M18 6L6 18" />,
  moon: <path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z" />,
  code: <path d="M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5M13.5 5.5l-3 13" />,
  play: <path d="M8 5.2l11 6.8-11 6.8z" />,
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="9.5" rx="2.6" />
      <path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7" />
    </>
  ),
  grid: (
    <>
      <rect x="4.5" y="4.5" width="6" height="6" rx="1.7" />
      <rect x="13.5" y="4.5" width="6" height="6" rx="1.7" />
      <rect x="4.5" y="13.5" width="6" height="6" rx="1.7" />
      <rect x="13.5" y="13.5" width="6" height="6" rx="1.7" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M15.4 8.6l-1.9 4.9-4.9 1.9 1.9-4.9z" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.7" />
      <path d="M4.9 20c.6-3.5 3.5-5.5 7.1-5.5s6.5 2 7.1 5.5" />
    </>
  ),
};

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 16, className, strokeWidth = 1.7 }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {shapes[name]}
    </svg>
  );
}