import { useEffect, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';

export type Tone = 'ok' | 'live' | 'off' | 'bad' | 'warn';

const TONE_COLOR: Record<Tone, string> = {
  ok: 'text-ok',
  live: 'text-accent',
  off: 'text-faint',
  bad: 'text-bad',
  warn: 'text-warn',
};

/** Filled = live or ok, hollow ring = idle or off, diamond = error. */
export const Lamp = ({ tone, className = '' }: { tone: Tone; className?: string }) => (
  <span className={`lamp ${TONE_COLOR[tone]} ${className}`} data-tone={tone} aria-hidden="true" />
);

export function Status({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-soft">
      <Lamp tone={tone} />
      {children}
    </span>
  );
}

export function Tag({
  children,
  mono,
  tone = 'plain',
  className = '',
}: {
  children: ReactNode;
  mono?: boolean;
  tone?: 'plain' | 'accent' | 'violet';
  className?: string;
}) {
  const color =
    tone === 'accent'
      ? 'border-accent/40 bg-accent-wash text-accent'
      : tone === 'violet'
        ? 'border-violet/40 text-violet'
        : 'border-line-strong text-soft';
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1 rounded border px-1.5 py-px text-xs leading-5 [overflow-wrap:anywhere] ${color} ${
        mono ? 'font-mono' : ''
      } ${className}`}
    >
      {children}
    </span>
  );
}

const VARIANT = {
  primary: 'bg-accent text-on-accent hover:bg-accent-strong',
  outline: 'border border-line-strong bg-raised text-ink hover:bg-inset',
  quiet: 'text-soft hover:bg-ink/7 hover:text-ink',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANT;
  icon?: ReactNode;
}

export function Button({ variant = 'outline', icon, className = '', children, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex min-h-8 items-center justify-center gap-1.5 rounded-md px-3 py-1 text-sm font-medium transition-colors disabled:opacity-50 ${VARIANT[variant]} ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}

export function useCopy() {
  const [state, setState] = useState<'ready' | 'copied' | 'failed'>('ready');
  useEffect(() => {
    if (state === 'ready') return;
    const timer = setTimeout(() => setState('ready'), 1600);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
  };
  return { state, copy };
}

/** A shell command you can copy. The prompt sign is drawn, not copied. */
export function Command({ text, label, className = '' }: { text: string; label?: string; className?: string }) {
  const { state, copy } = useCopy();
  return (
    <div
      className={`flex min-w-0 items-center gap-2 rounded-lg border border-line-strong bg-inset py-1 pr-1 pl-3.5 font-mono text-sm ${className}`}
    >
      <span className="text-faint select-none" aria-hidden="true">
        $
      </span>
      <code className="min-w-0 flex-1 overflow-x-auto py-1.5 whitespace-nowrap">{text}</code>
      <button
        type="button"
        onClick={() => copy(text)}
        aria-label={label ? `Copy ${label}` : `Copy command: ${text}`}
        className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 font-sans text-xs font-medium transition-colors ${
          state === 'copied' ? 'bg-ok-wash text-ok' : 'text-soft hover:bg-ink/8 hover:text-ink'
        }`}
      >
        {state === 'copied' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
        <span aria-live="polite">{state === 'copied' ? 'Copied' : state === 'failed' ? 'Select to copy' : 'Copy'}</span>
      </button>
    </div>
  );
}

/** Roving arrow-key focus for a row of buttons, shared by radio groups and tab lists. */
function useArrowKeys<T extends string>(ids: T[], value: T, onChange: (id: T) => void) {
  const refs = useRef(new Map<T, HTMLButtonElement>());
  const onKeyDown = (event: KeyboardEvent) => {
    const index = ids.indexOf(value);
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % ids.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + ids.length) % ids.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = ids.length - 1;
    if (next < 0) return;
    event.preventDefault();
    onChange(ids[next]);
    refs.current.get(ids[next])?.focus();
  };
  const register = (id: T) => (node: HTMLButtonElement | null) => {
    if (node) refs.current.set(id, node);
    else refs.current.delete(id);
  };
  return { onKeyDown, register };
}

export interface Option<T extends string> {
  id: T;
  label: ReactNode;
  title?: string;
}

/** A compact radio group drawn as a segmented control. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = 'md',
  className = '',
}: {
  options: Option<T>[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const { onKeyDown, register } = useArrowKeys(
    options.map((o) => o.id),
    value,
    onChange,
  );
  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={`inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-line bg-inset p-0.5 ${className}`}
    >
      {options.map((option) => {
        const on = option.id === value;
        return (
          <button
            key={option.id}
            ref={register(option.id)}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            title={option.title}
            onClick={() => onChange(option.id)}
            className={`inline-flex items-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-colors ${
              size === 'sm' ? 'h-6 px-2 text-xs' : 'h-7 px-2.5 text-sm'
            } ${on ? 'bg-selected text-ink shadow-[0_0_0_1px_var(--line-strong)]' : 'text-faint hover:text-ink'}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** An ARIA tab list. Panels must use `id={`${idBase}-panel-${id}`}` and `aria-labelledby={`${idBase}-tab-${id}`}`. */
export function Tabs<T extends string>({
  options,
  value,
  onChange,
  label,
  idBase,
  className = '',
}: {
  options: Option<T>[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  idBase: string;
  className?: string;
}) {
  const { onKeyDown, register } = useArrowKeys(
    options.map((o) => o.id),
    value,
    onChange,
  );
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={`flex items-center gap-0.5 ${className}`}>
      {options.map((option) => {
        const on = option.id === value;
        return (
          <button
            key={option.id}
            ref={register(option.id)}
            id={`${idBase}-tab-${option.id}`}
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls={`${idBase}-panel-${option.id}`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(option.id)}
            className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
              on ? 'bg-selected text-ink shadow-[0_0_0_1px_var(--line-strong)]' : 'text-faint hover:bg-ink/6 hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export const Kbd = ({ children }: { children: ReactNode }) => (
  <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded border border-line-strong border-b-2 bg-raised px-1.5 text-xs text-soft">
    {children}
  </kbd>
);

/** Section heading rail: a title and a short plain-language lede, left aligned. */
export function SectionHead({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div className="max-w-xl">
      <h2 id={id} className="title">
        {title}
      </h2>
      <div className="lede mt-4">{children}</div>
    </div>
  );
}
