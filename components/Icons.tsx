/**
 * Shared inline-SVG icon set for the header / nav / auth affordances.
 * No new dependency, no emoji — stroke icons drawn in currentColor so
 * they inherit the surrounding text colour and hover state.
 */

import type { ReactNode } from "react";

type IconProps = {
  size?: number;
  className?: string;
};

function Base({
  size = 18,
  className,
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

export function IconDashboard({ size, className }: IconProps) {
  return (
    <Base size={size} className={className}>
      <rect x="3" y="3" width="6" height="6" rx="1" />
      <rect x="11" y="3" width="6" height="6" rx="1" />
      <rect x="3" y="11" width="6" height="6" rx="1" />
      <rect x="11" y="11" width="6" height="6" rx="1" />
    </Base>
  );
}

export function IconUser({ size, className }: IconProps) {
  return (
    <Base size={size} className={className}>
      <circle cx="10" cy="7" r="3.5" />
      <path d="M3.5 17c1.2-3 3.6-4.5 6.5-4.5s5.3 1.5 6.5 4.5" />
    </Base>
  );
}

export function IconSearch({ size, className }: IconProps) {
  return (
    <Base size={size} className={className}>
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="M13 13l4.5 4.5" />
    </Base>
  );
}

export function IconChevronDown({ size = 12, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M2.5 4.5L6 8l3.5-3.5" />
    </svg>
  );
}

export function IconMenu({ size, className }: IconProps) {
  return (
    <Base size={size} className={className}>
      <path d="M2 6h16M2 14h16" />
    </Base>
  );
}

export function IconClose({ size, className }: IconProps) {
  return (
    <Base size={size} className={className}>
      <path d="M4 4l12 12M16 4L4 16" />
    </Base>
  );
}
