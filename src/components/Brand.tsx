import type { CSSProperties } from 'react';
import { Terminal } from 'lucide-react';

export type IconKey = 'codex' | 'antigravity' | 'gemini' | 'claude' | 'grok' | 'cursor' | 'custom';

/**
 * Third-party logos need each company's permission, so harnesses are drawn as Taverly's own letter tiles.
 * Names are always written nearby; the tint tells tiles with the same letter apart.
 */
const MARKS: Record<Exclude<IconKey, 'custom'>, { letter: string; tone: string }> = {
  claude: { letter: 'C', tone: 'var(--violet)' },
  codex: { letter: 'C', tone: 'var(--accent)' },
  cursor: { letter: 'C', tone: 'var(--warn)' },
  grok: { letter: 'G', tone: 'var(--ink)' },
  antigravity: { letter: 'A', tone: 'var(--ok)' },
  gemini: { letter: 'G', tone: 'var(--ok)' },
};

export function BrandIcon({
  icon,
  size = 16,
  label,
  className = '',
}: {
  icon: IconKey;
  size?: number;
  /** Omit when the name is already written next to the icon. */
  label?: string;
  className?: string;
}) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const };
  if (icon === 'custom') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center text-soft ${className}`}
        style={{ width: size, height: size }}
        {...a11y}
      >
        <Terminal size={Math.max(12, Math.round(size * 0.85))} strokeWidth={1.9} />
      </span>
    );
  }
  const mark = MARKS[icon];
  return (
    <span
      className={`brand-mark ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.62, '--tone': mark.tone } as CSSProperties}
      {...a11y}
    >
      {mark.letter}
    </span>
  );
}

export function TaverlyMark({ size = 24, className = '' }: { size?: number; className?: string }) {
  return <img src="/taverly.png" width={size} height={size} alt="" className={`shrink-0 ${className}`} />;
}

