import type { ReactElement } from "react";
import type { PillarIconId } from "@/data/pillars";

export function ExpandIcon(): ReactElement {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M9.5 1.5H14.5V6.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 14.5H1.5V9.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CloseIcon(): ReactElement {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M18 6L6 18M6 6l12 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronLeftIcon(): ReactElement {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M10 12L6 8L10 4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronRightIcon(): ReactElement {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M6 4L10 8L6 12"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const CHAT_ROWS: ReadonlyArray<readonly [string, string]> = [
  ["Jobs completed", "41"],
  ["Invoices sent", "38"],
  ["Still unpaid", "3"],
];

const ICON_MAP: Readonly<Record<PillarIconId, () => ReactElement>> = {
  "one-screen-kpis": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="7" width="29" height="26" rx="3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="3" y1="13" x2="32" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="6" y="16" width="10" height="6" rx="2" fill="currentColor" fillOpacity="0.85" />
      <rect x="19" y="16" width="10" height="6" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="6" y="24.5" width="10" height="6" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="19" y="24.5" width="10" height="6" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="33" y="25" width="11" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="36.5" y1="28" x2="40.5" y2="28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="35.5" y1="33" x2="41.5" y2="33" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="35.5" y1="37.5" x2="39.5" y2="37.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  ),
  "three-second-read": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="3" y1="8" x2="18" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="3" y1="12.5" x2="14" y2="12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="3" y1="17" x2="18" y2="17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="3" y1="21.5" x2="11" y2="21.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="3" y1="26" x2="18" y2="26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="3" y1="30.5" x2="14" y2="30.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="3" y1="35" x2="18" y2="35" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="3" y1="39.5" x2="12" y2="39.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="22" y1="18" x2="26" y2="18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 15.5l2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="29" y="14" width="15" height="8" rx="2.5" fill="currentColor" fillOpacity="0.9" />
      <rect x="29" y="25" width="15" height="6.5" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="29" y="34.5" width="10" height="5.5" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
    </svg>
  ),
  "decisions-encoded": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="5" width="24" height="14" rx="3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 19v4.5l5-4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="7" y="10.2" width="12" height="3.6" rx="1.75" fill="currentColor" fillOpacity="0.88" />
      <line x1="28.5" y1="12" x2="31.5" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M30 10l2 2-2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="32" y="5" width="12" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="35" y1="10" x2="41" y2="10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="35" y1="14" x2="39" y2="14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="38" y1="19.5" x2="38" y2="23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M36 21.2l2 2 2-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="4" y="26" width="8" height="4" rx="1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="15" y1="28" x2="44" y2="28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="4" y="33" width="8" height="4" rx="1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="15" y1="35" x2="44" y2="35" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="4" y="40" width="8" height="4" rx="1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="15" y1="42" x2="38" y2="42" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  ),
  "spreadsheet-migration": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-19 12 26)">
        <rect x="3.5" y="18" width="15" height="17" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      </g>
      <g transform="rotate(-8 12 22)">
        <rect x="5" y="13.5" width="15" height="17" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      </g>
      <g transform="rotate(5 12 18)">
        <rect x="4" y="9" width="15" height="17" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="4" y1="14.5" x2="19" y2="14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
        <line x1="11.5" y1="14.5" x2="11.5" y2="26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      </g>
      <line x1="22" y1="24" x2="26" y2="24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24.5 21.5l2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="29" y="9" width="15" height="26" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="29" y1="15" x2="44" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="32" y="18.5" width="9" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.88" />
      <line x1="32" y1="25.5" x2="41" y2="25.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="32" y1="30" x2="41" y2="30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M31 40.5l2.5 2.5 5-5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  "customer-history": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M17 5a1.6 1.6 0 011.6-1.6h2.6a1.2 1.2 0 011.16.88l.8 2.8a1.2 1.2 0 01-.5 1.32l-1.52 1.04a11.2 11.2 0 005.12 5.12l1.04-1.52a1.2 1.2 0 011.32-.5l2.8.8a1.2 1.2 0 01.88 1.16v2.6a1.6 1.6 0 01-1.6 1.6C22.76 19.8 17 14.04 17 5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="6" y="21" width="36" height="23" rx="3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="10" y="25" width="13" height="3.5" rx="1.75" fill="currentColor" fillOpacity="0.85" />
      <line x1="12" y1="32" x2="12" y2="39.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <circle cx="12" cy="32.5" r="1.3" fill="currentColor" fillOpacity="0.55" />
      <circle cx="12" cy="36" r="1.3" fill="currentColor" fillOpacity="0.55" />
      <circle cx="12" cy="39.5" r="1.3" fill="currentColor" fillOpacity="0.55" />
      <line x1="16" y1="32.5" x2="37" y2="32.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="16" y1="36" x2="33" y2="36" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="16" y1="39.5" x2="29" y2="39.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  ),
  "built-for-you": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 9H26V20A4 4 0 1 0 26 28V39H4Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="8" y="13" width="9" height="3.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="8" y1="24" x2="19" y2="24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="8" y1="32" x2="19" y2="32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M26 15H31A4 4 0 1 1 39 15H44V33H26V28A4 4 0 1 0 26 20Z" fill="currentColor" fillOpacity="0.88" />
    </svg>
  ),
  "invoice-auto-send": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="7" width="24" height="32" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="10" y1="13" x2="20" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="10" y1="19" x2="26" y2="19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="10" y1="23" x2="26" y2="23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="10" y1="27" x2="22" y2="27" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="10" y1="31" x2="26" y2="31" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="18" y="33.5" width="8" height="3" rx="1.5" fill="currentColor" fillOpacity="0.85" />
      <path d="M33 8l10 4.5-10 4.5 2-4.5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M41 21a9 9 0 0 1-9 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M34.5 27.5L32 30l2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
    </svg>
  ),
  "entered-once": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="5" width="20" height="9" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="17" y="8.25" width="9" height="2.5" rx="1.25" fill="currentColor" fillOpacity="0.9" />
      <line x1="29" y1="7.5" x2="29" y2="11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="24" y1="14" x2="24" y2="19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M21.5 16.5L24 19l2.5-2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="4" y="22" width="11" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="18" y="22" width="11" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="32" y="22" width="11" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="15" y1="28" x2="18" y2="28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="29" y1="28" x2="32" y2="28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M6.6 27.5l1.9 1.9 3.4-3.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <path d="M20.6 27.5l1.9 1.9 3.4-3.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <path d="M34.6 27.5l1.9 1.9 3.4-3.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <circle cx="24" cy="40" r="4.5" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
      <path d="M24 37.4V40l1.9 1.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
    </svg>
  ),
  "freed-capacity": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M35.5 4l3-3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="34" y="6" width="9" height="6" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="26" y="13" width="9" height="6" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="18" y="20" width="9" height="6" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="20.5" y1="23" x2="24.5" y2="23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <circle cx="10" cy="32.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 44.5c0-4 3.1-6.4 7-6.4s7 2.4 7 6.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="17.5" y1="38.5" x2="21" y2="38.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="21" y="34.5" width="15" height="8" rx="3" fill="currentColor" fillOpacity="0.9" />
    </svg>
  ),
  "after-hours-triage": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M13.6 4.6a6.6 6.6 0 100 12.8 7.4 7.4 0 010-12.8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="3" y="22" width="13" height="9.5" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="6.5" y1="26.5" x2="12.5" y2="26.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M16 26.5L24 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M16 27.5L26 37" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <circle cx="25.5" cy="13" r="2.8" fill="currentColor" fillOpacity="0.9" />
      <circle cx="36" cy="10" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M30.5 19.5c0-3 2.5-4.9 5.5-4.9s5.5 1.9 5.5 4.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="27" y="31" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="30" y1="35.5" x2="40" y2="35.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="30" y1="39" x2="37" y2="39" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  ),
  "systems-connected": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="17" y1="11.5" x2="20" y2="11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="28" y1="11.5" x2="31" y2="11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="37" y1="21" x2="37" y2="27.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="30" y1="34.5" x2="18" y2="34.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M21 32.6l-2.6 1.9 2.6 1.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="10.5" y1="27.5" x2="10.5" y2="17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="20.5" y="9.7" width="7" height="3.6" rx="1.75" fill="currentColor" fillOpacity="0.88" />
      <rect x="4" y="6" width="13" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="7" y1="11.5" x2="14" y2="11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <ellipse cx="37" cy="9" rx="6" ry="2.4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M31 9v9.6c0 1.33 2.69 2.4 6 2.4s6-1.07 6-2.4V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="30" y="28" width="14" height="13" rx="3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="33" y1="33" x2="41" y2="33" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="33" y1="37" x2="38" y2="37" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <circle cx="10.5" cy="34.5" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7.6 34.5l2.1 2.1 3.8-4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
    </svg>
  ),
  "document-from-record": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="11" width="14" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="6.5" y1="17" x2="13.5" y2="17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="6.5" y1="21.5" x2="11" y2="21.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="18.5" y1="19" x2="23" y2="19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M20.5 16.5l2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27 5h9l8 8v27a2 2 0 01-2 2H27a2 2 0 01-2-2V7a2 2 0 012-2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M36 5v8h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="29" y1="19" x2="40" y2="19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="29" y1="23.5" x2="37" y2="23.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="29" y="27.5" width="9" height="4" rx="2" fill="currentColor" fillOpacity="0.85" />
      <path d="M29 37.5c1.4-2.6 2.5 1.6 3.9 0s2.2-3 3.5-1.2 1.9 1.4 2.6.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="29" y1="40.5" x2="40" y2="40.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  ),
  "business-chat": () => (
    <svg viewBox="0 0 320 240" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="118" y="4" width="200" height="38" rx="15" fill="currentColor" fillOpacity="0.14" />
      <rect x="118" y="4" width="200" height="38" rx="15" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
      <text x="303" y="28" textAnchor="end" fontFamily="inherit" fontSize="15" fontWeight="500" fill="currentColor" fillOpacity="0.92">
        How did last month go?
      </text>
      <rect x="2" y="50" width="256" height="146" rx="15" fill="currentColor" fillOpacity="0.06" />
      <rect x="2" y="50" width="256" height="146" rx="15" stroke="currentColor" strokeWidth="1.5" />
      <text x="22" y="74" fontFamily="inherit" fontSize="14" fontWeight="500" fill="currentColor" fillOpacity="0.72">
        Last month, across every job:
      </text>
      {CHAT_ROWS.map(([label, value], i) => {
        const y = 100 + i * 26;
        return (
          <g key={label}>
            <text x="22" y={y} fontFamily="inherit" fontSize="14" fontWeight="500" fill="currentColor" fillOpacity="0.62">
              {label}
            </text>
            <text x="238" y={y + 2} textAnchor="end" fontFamily="inherit" fontSize="21" fontWeight="600" fill="currentColor" fillOpacity="0.95">
              {value}
            </text>
          </g>
        );
      })}
      <text x="22" y="180" fontFamily="inherit" fontSize="14" fontWeight="500" fill="currentColor" fillOpacity="0.55">
        From your own records.
      </text>
      <rect x="2" y="206" width="252" height="32" rx="16" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
      <line x1="24" y1="214" x2="24" y2="230" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="36" y1="222" x2="104" y2="222" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <circle cx="288" cy="222" r="16" stroke="currentColor" strokeWidth="1.5" />
      <path d="M281 222h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M289 217l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  "private-ai": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="5" width="42" height="38" rx="3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="6.5" y="8.5" width="35" height="31" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="9.5" y="12" width="8" height="3.5" rx="1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="30.5" y="12" width="8" height="3.5" rx="1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="9.5" y="32.5" width="8" height="3.5" rx="1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="30.5" y="32.5" width="8" height="3.5" rx="1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <path d="M13.5 18.5c-2.2 3.6-2.2 7.4 0 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M34.5 18.5c2.2 3.6 2.2 7.4 0 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="17.5" y="17.5" width="13" height="13" rx="3.5" transform="rotate(45 24 24)" fill="currentColor" fillOpacity="0.88" />
    </svg>
  ),
  "ai-safety": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="3" y1="21" x2="45" y2="21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="3" y1="35" x2="45" y2="35" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="4" y="25" width="11" height="6" rx="2.5" fill="currentColor" fillOpacity="0.88" />
      <path d="M17.5 25l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="30" cy="8.5" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M24.5 16.1c0-3 2.5-4.7 5.5-4.7s5.5 1.7 5.5 4.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="30" y1="16.5" x2="30" y2="23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="24" y="23" width="12" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27 27.9l2 2 4-4.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="38" y="25" width="6" height="6" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
    </svg>
  ),
  "doc-extraction": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="5" width="21" height="38" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="6.5" y1="10.5" x2="20.5" y2="10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="6.5" y1="14.5" x2="17" y2="14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="6.5" y1="35" x2="20.5" y2="35" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="6.5" y1="39" x2="15" y2="39" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="6.5" y="18.5" width="11" height="3.5" rx="1.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="6.5" y="24" width="11" height="3.5" rx="1.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="6.5" y="29.5" width="11" height="3.5" rx="1.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <path d="M18.5 19.5L29 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="18.5" y1="25.2" x2="29" y2="24.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M26.4 22.8l2.8 1.7-2.6 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.5 30.8L29 34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="30.5" y="12.5" width="5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="38" y1="15" x2="45" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="30.5" y="22" width="5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="38" y="22" width="7" height="5" rx="2" fill="currentColor" fillOpacity="0.88" />
      <rect x="30.5" y="31.5" width="5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="38" y1="34" x2="43.5" y2="34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  ),
  "after-hours-ai-agent": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M11 3.5a6.6 6.6 0 100 12.8 7.4 7.4 0 010-12.8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="3" y="18" width="19" height="13" rx="3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 31v4.5l5-4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="6.5" y1="23" x2="18.5" y2="23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="6.5" y1="27" x2="14" y2="27" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="23" y1="28" x2="26.5" y2="28" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M25 25.5l2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="29" y="12" width="15" height="30" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="29" y1="18" x2="44" y2="18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="32" y="21" width="9" height="5" rx="1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="32" y="29" width="9" height="5" rx="1.75" fill="currentColor" fillOpacity="0.9" />
      <rect x="32" y="36.5" width="9" height="3.5" rx="1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
    </svg>
  ),
  "quote-from-history": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="7" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="6" y="10.5" width="6" height="3" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="3" y="19" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="6" y="22.5" width="6" height="3" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="3" y="31" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="6" y="34.5" width="6" height="3" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <path d="M18 12c6 .6 7.5 5.4 10.5 10.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="18" y1="24" x2="28.5" y2="24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M18 36c6-.6 7.5-5.4 10.5-10.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="30" y="5" width="14" height="38" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="33" y1="10" x2="41" y2="10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="33" y1="14.5" x2="41" y2="14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="33" y="21.5" width="9" height="5" rx="2" fill="currentColor" fillOpacity="0.88" />
      <line x1="33" y1="33" x2="41" y2="33" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="33" y1="37.5" x2="38" y2="37.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  ),
  "inbox-routed": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="6" width="13" height="9" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <path d="M4.2 7.4l5.3 4 5.3-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="3" y="19" width="13" height="9" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.2 20.4l5.3 4 5.3-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="3" y="32" width="13" height="9" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <path d="M4.2 33.4l5.3 4 5.3-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <path d="M17 10c5-.6 8-2 12-2.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M26.5 5.6l2.9 1.5-2.2 2.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="17" y1="23.5" x2="26" y2="24.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M23.8 22.2l2.9 2.4-3.3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="17" y1="36.5" x2="26" y2="37.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M28 22.5v-2.5h6l1.6 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="28" y="22.5" width="16" height="9.5" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M28 35.5v-2h5.5l1.5 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="28" y="35.5" width="16" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="30" y="3" width="13" height="5.5" rx="2" fill="currentColor" fillOpacity="0.9" />
    </svg>
  ),
  "agency-grade-build": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="17" y="9" width="24" height="20" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="21" y1="15" x2="37" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="21" y1="20" x2="33" y2="20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M6 5h6.5v27H43v6.5H6z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="19" y1="32" x2="19" y2="35.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="26" y1="32" x2="26" y2="35.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="33" y1="32" x2="33" y2="35.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="12.5" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="12.5" y1="19" x2="16" y2="19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="17" y="22.5" width="10" height="6.5" rx="2" fill="currentColor" fillOpacity="0.88" />
    </svg>
  ),
  "conversion-path": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="4" width="24" height="40" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="9" y="8.5" width="16" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="9" y1="18" x2="25" y2="18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="9" y1="22" x2="22" y2="22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="9" y1="26" x2="19" y2="26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="9" y="31" width="16" height="7" rx="3.5" fill="currentColor" fillOpacity="0.88" />
      <path d="M32 28.5a10 10 0 010 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M38 24.5a16 16 0 010 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  ),
  "ai-readable-page": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="6" width="17" height="36" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="6" y="10" width="11" height="3.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="6" y1="18" x2="17" y2="18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="6" y1="22" x2="14.5" y2="22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="6" y1="29" x2="17" y2="29" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="6" y1="33" x2="13" y2="33" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="21.5" y1="24" x2="25" y2="24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M23 21.5l2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="28" y1="11" x2="28" y2="38.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="28" y1="14" x2="32" y2="14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="33" y="11.5" width="11" height="5" rx="2" fill="currentColor" fillOpacity="0.88" />
      <line x1="28" y1="23" x2="32" y2="23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="33" y="20.5" width="11" height="5" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="28" y1="32" x2="32" y2="32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="33" y="29.5" width="8" height="5" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <path d="M36 36.5v2h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="40" y="36" width="4" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
    </svg>
  ),
  "granular-tracking": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="5" width="9" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="14" y="5" width="9" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="25" y="5" width="9" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="36" y="5" width="8" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="27" y="8" width="5" height="7" rx="1.75" fill="currentColor" fillOpacity="0.9" />
      <line x1="3" y1="24" x2="29.5" y2="24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="7.5" cy="24" r="1.6" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
      <circle cx="18.5" cy="24" r="1.6" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
      <circle cx="25.5" cy="24" r="1.6" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
      <line x1="29.5" y1="19.5" x2="29.5" y2="31" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="26" y1="35" x2="44" y2="35" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="26" y1="39.5" x2="40" y2="39.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="26" y1="44" x2="36" y2="44" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  ),
  "snappy-and-secure": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.5 21v-4a6.5 6.5 0 0113 0v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="11" y="21" width="26" height="20" rx="3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="15" y1="28" x2="15" y2="34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="33" y1="28" x2="33" y2="34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M26 24l-6 8h3.5L22 38l6-8h-3.5z" fill="currentColor" fillOpacity="0.88" />
    </svg>
  ),
  "platform-migration": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="7" width="16" height="34" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="6" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="6" y="17" width="10" height="4.5" rx="1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="6" y1="27" x2="16" y2="27" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="6" y1="32" x2="16" y2="32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="6" y1="37" x2="12" y2="37" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="21" y1="24" x2="26" y2="24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M23.5 21.5l2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="29" y="7" width="16" height="34" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="32" y1="12" x2="42" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="32" y="17" width="10" height="4.5" rx="1.75" fill="currentColor" fillOpacity="0.88" />
      <line x1="32" y1="27" x2="42" y2="27" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="32" y1="32" x2="42" y2="32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="32" y1="37" x2="38" y2="37" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  ),
  "form-to-record": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="8" width="17" height="32" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="7" y="13" width="11" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="7" y="21" width="11" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="7" y="30" width="11" height="6" rx="2" fill="currentColor" fillOpacity="0.85" />
      <line x1="23" y1="22" x2="27.5" y2="22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M25.5 19.5L28 22l-2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="22.5" y="32" width="7" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <path d="M22 37.8l6.8-5.61" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="30" y="12" width="13" height="24" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="36.5" cy="19" r="3" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
      <line x1="33" y1="26" x2="40" y2="26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="33" y1="30" x2="38" y2="30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  ),
  "marcommand-engine": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="5" cy="7" r="2.2" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
      <circle cx="5" cy="15.5" r="2.2" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
      <circle cx="5" cy="24" r="2.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="5" cy="32.5" r="2.2" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
      <circle cx="5" cy="41" r="2.2" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55" />
      <path d="M7.5 7Q16 7 19.5 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M7.5 15.5Q16 15.5 19.5 22.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M7.5 24h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M7.5 32.5Q16 32.5 19.5 25.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M7.5 41Q16 41 19.5 27" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <circle cx="26" cy="24" r="6.5" fill="currentColor" fillOpacity="0.88" />
      <line x1="32.5" y1="24" x2="45" y2="24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="35" y="13.5" width="9" height="7" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="35" y="27.5" width="9" height="7" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
    </svg>
  ),
  "true-acquisition-cost": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="6" width="24" height="5.5" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="5" y="13.5" width="16" height="5.5" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="5" y="21" width="29" height="5.5" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="5" y="28.5" width="12" height="5.5" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="3" y1="37" x2="45" y2="37" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="5" y="39.5" width="19" height="6" rx="2.5" fill="currentColor" fillOpacity="0.88" />
      <circle cx="36" cy="40" r="2.8" stroke="currentColor" strokeWidth="1.5" />
      <path d="M32 46c0-2.2 1.8-3.5 4-3.5s4 1.3 4 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  ),
  "ongoing-cadence": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="6" width="41" height="8" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="8" y1="17" x2="8" y2="38" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="17" y1="17" x2="17" y2="38" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="26" y1="17" x2="26" y2="38" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <line x1="35" y1="17" x2="35" y2="38" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="39.5" y="16.5" width="5" height="22" rx="2.5" fill="currentColor" fillOpacity="0.88" />
      <line x1="3" y1="41" x2="44" y2="41" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  "ai-findable-seo": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="18" width="11" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="6" y1="23" x2="11" y2="23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M14.5 22Q21 22 24 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M14.5 27Q21 27 24 33" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="26" y="4" width="18" height="5" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="26" y="11.5" width="13" height="4" rx="1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="26" y="18" width="9" height="4" rx="1.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="26" y="27" width="18" height="13" rx="4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M31 40v4l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="29" y="31" width="12" height="5" rx="2" fill="currentColor" fillOpacity="0.88" />
    </svg>
  ),
  "review-funnel": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="4" width="13" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 9.5l2 2 4.5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="17.5" y1="9.5" x2="21" y2="9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M19 7l2.5 2.5L19 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="22" y="4" width="14" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="25" y1="9.5" x2="33" y2="9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M38 16.5c5 4.5 4.5 13-2 16.5H29" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <path d="M31.5 30.5L29 33l2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="3" y="19" width="21" height="8" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <line x1="6.5" y1="23" x2="19" y2="23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <rect x="3" y="29" width="21" height="8" rx="2.5" fill="currentColor" fillOpacity="0.88" />
      <rect x="3" y="39" width="21" height="8" rx="2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
    </svg>
  ),
  "shared-success": () => (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M13 6H7v36h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M35 6h6v36h-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="16" y="34" width="16" height="6" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="16" y="26" width="16" height="6" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="16" y="18" width="16" height="6" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.55" />
      <rect x="16" y="10" width="16" height="6" rx="2" fill="currentColor" fillOpacity="0.88" />
    </svg>
  ),
};

export function PillarTileIcon({ iconId }: { iconId: PillarIconId }): ReactElement {
  const Icon = ICON_MAP[iconId];
  return <Icon />;
}
