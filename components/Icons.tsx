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

/**
 * Brand marks for the social links (header/footer). Filled paths in
 * currentColor — same artwork ShareButtons uses — so they inherit the
 * surrounding text colour in light and dark themes alike.
 */
export function IconFacebook({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

export function IconWhatsApp({ size = 18, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}
