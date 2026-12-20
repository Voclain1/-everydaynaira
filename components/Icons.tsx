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

export function IconSun({ size, className }: IconProps) {
  return (
    <Base size={size} className={className}>
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M15.8 4.2l-1.4 1.4M5.6 14.4l-1.4 1.4" />
    </Base>
  );
}

export function IconMoon({ size, className }: IconProps) {
  return (
    <Base size={size} className={className}>
      <path d="M16.5 12.8A7 7 0 1 1 7.2 3.5a5.6 5.6 0 0 0 9.3 9.3Z" />
    </Base>
  );
}

export function IconSystem({ size, className }: IconProps) {
  return (
    <Base size={size} className={className}>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 3a7 7 0 0 1 0 14Z" fill="currentColor" stroke="none" />
    </Base>
  );
}

export function IconHome({ size, className }: IconProps) {
  return (
    <Base size={size} className={className}>
      <path d="M3 9.5 10 3l7 6.5M5 8.5V17h10V8.5" />
    </Base>
  );
}

export function IconGuides({ size, className }: IconProps) {
  return (
    <Base size={size} className={className}>
      <path d="M5 3h11a1 1 0 0 1 1 1v13H6a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1Z" />
      <path d="M4 15a2 2 0 0 1 2-2h11" />
    </Base>
  );
}

export function IconTools({ size, className }: IconProps) {
  return (
    <Base size={size} className={className}>
      <rect x="5" y="2.5" width="10" height="15" rx="1.5" />
      <path d="M8 6h4M8 10h.01M11 10h.01M14 10h.01M8 13.5h.01M11 13.5h.01M14 13.5h.01" />
    </Base>
  );
}

export function IconStart({ size, className }: IconProps) {
  return (
    <Base size={size} className={className}>
      <circle cx="10" cy="10" r="7" />
      <path d="m12.8 7.2-1.7 4-4 1.7 1.7-4Z" />
    </Base>
  );
}
