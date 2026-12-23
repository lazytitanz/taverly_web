import { useId } from 'react';
import { Terminal } from 'lucide-react';
import antigravity from '@lobehub/icons-static-svg/icons/antigravity-color.svg?raw';
import claude from '@lobehub/icons-static-svg/icons/claude-color.svg?raw';
import codex from '@lobehub/icons-static-svg/icons/codex-color.svg?raw';
import cursor from '@lobehub/icons-static-svg/icons/cursor.svg?raw';
import gemini from '@lobehub/icons-static-svg/icons/gemini-color.svg?raw';
import grok from '@lobehub/icons-static-svg/icons/grok.svg?raw';

export type IconKey = 'codex' | 'antigravity' | 'gemini' | 'claude' | 'grok' | 'cursor' | 'custom';

/** The same vendor artwork as the desktop app. Grok and Cursor are one colour and follow the text. */
const LOGOS: Record<Exclude<IconKey, 'custom'>, string> = { antigravity, claude, codex, cursor, gemini, grok };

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
  const uid = useId().replace(/\W/g, '');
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
  // Gradient and mask ids must be unique per instance, and <title> would add a stray tooltip.
  const svg = LOGOS[icon].replace(/<title>.*?<\/title>/, '').replaceAll('_R_0_', uid);
  return (
    <span
      className={`brand-icon ${className}`}
      style={{ width: size, height: size }}
      {...a11y}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export function TaverlyMark({ size = 24, className = '' }: { size?: number; className?: string }) {
  return <img src="/taverly.png" width={size} height={size} alt="" className={`shrink-0 ${className}`} />;
}

