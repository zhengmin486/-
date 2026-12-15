import type { ReactNode } from "react";
import type { IconName } from "../types";

const shapes: Record<IconName, ReactNode> = {
  spark: (
    <path d="M12 3.5l1.8 4.7 4.7 1.8-4.7 1.8L12 16.5l-1.8-4.7L5.5 10l4.7-1.8z" />
  ),
  chat: (
    <path d="M20 12.2c0 3.4-3.4 6.2-7.6 6.2-1 0-2-.2-2.9-.5L5 20l1.2-3.4C5.2 15.4 4.6 13.9 4.6 12.2 4.6 8.8 8 6 12.2 6S20 8.8 20 12.2z" />
  ),
  pointer: <path d="M6.5 3.5l12 8.2-5.1 1.4 2.2 5.6-2.4 1-2.2-5.6-3.6 3.6z" />,
  lock: (
    <>
      <rect x="4.5" y="10.5" width="15" height="9.5" rx="2.6" />
      <path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7" />
    </>
  ),
  check: <path d="M4.5 12.6l4.8 4.7L19.5 6.9" />,
  drop: (
    <path d="M12 3.2c3.4 4.2 5.4 6.9 5.4 9.3a5.4 5.4 0 1 1-10.8 0C6.6 10.1 8.6 7.4 12 3.2z" />
  ),
  ticket: (
    <>
      <path d="M3.5 8.5h17v3a2.2 2.2 0 0 0 0 4.4v3h-17v-3a2.2 2.2 0 0 0 0-4.4z" />
      <path d="M9.6 9v1.4M9.6 12.9v1.4M9.6 16.8v1.2" />
    </>
  ),
  marble: (
    <>
      <circle cx="12" cy="12" r="7.5" />
      <path d="M7.9 16.3c1.5-3.4 4.6-5.7 8.3-6.7" />
    </>
  ),
  chevronLeft: <path d="M14.5 5.5L8 12l6.5 6.5" />,
  play: <path d="M8 5.2l11 6.8-11 6.8z" />,
  pause: <path d="M9.5 5.5v13M14.5 5.5v13" />,
  edit: (
    <>
      <path d="M4.5 19.5h4L20 8l-4-4L4.5 15.5z" />
      <path d="M14.5 5.5l4 4" />
    </>
  ),
  trash: <path d="M4.5 7.5h15M9.5 7.5V5h5v2.5M6.5 7.5l1 12.5h9l1-12.5" />,
  arrowRight: <path d="M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5" />,
  undo: (
    <>
      <path d="M4.5 10.5a7.5 7.5 0 1 1 2.2 8.9" />
      <path d="M4.5 5v5.5H10" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.6M12 7.8v.5" />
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
  book: (
    <>
      <path d="M12 7.4C10.4 5.9 8.2 5.2 4.5 5.4v12c3.7-.2 5.9.5 7.5 2 1.6-1.5 3.8-2.2 7.5-2v-12c-3.7-.2-5.9.5-7.5 2z" />
      <path d="M12 7.4v12" />
    </>
  ),
  bag: (
    <>
      <path d="M5.5 8.5h13l-1 11.5h-11z" />
      <path d="M9 8.5V6.8a3 3 0 0 1 6 0v1.7" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.5" r="3.7" />
      <path d="M4.9 20c.6-3.5 3.5-5.5 7.1-5.5s6.5 2 7.1 5.5" />
    </>
  ),
  more: (
    <>
      <circle cx="6" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="18" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  alert: (
    <>
      <path d="M12 4.5l8.5 15h-17z" />
      <path d="M12 10v4.2M12 16.7v.4" />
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
