import { useEffect, useRef, useState, type FocusEvent, type PointerEvent as ReactPointerEvent } from 'react';
import {
  AppWindow,
  BookOpen,
  CalendarClock,
  ChevronDown,
  Menu,
  Moon,
  MoonStar,
  Network,
  Plug,
  ShieldCheck,
  Sun,
  Workflow,
  X,
  type LucideIcon,
} from 'lucide-react';
import { THEMES, type Theme } from '../lib/theme';
import { TaverlyMark } from './Brand';
import { Segmented } from './ui';

const PRODUCT: { href: string; label: string; detail: string; icon: LucideIcon }[] = [
  { href: '#workspace', label: 'Workspace', detail: 'Watch one task move across three providers.', icon: AppWindow },
  { href: '#harnesses', label: 'Harnesses', detail: 'Connect the CLIs you already sign in to.', icon: Plug },
  { href: '#workflows', label: 'Workflows', detail: 'Files, browser, terminal and subagents.', icon: Workflow },
  { href: '#control', label: 'Control', detail: 'Permission modes and what each plan has left.', icon: ShieldCheck },
  { href: '#mcp', label: 'MCP', detail: 'One set of tools for every agent.', icon: Network },
  { href: '#availability', label: 'Availability', detail: 'Coming soon to Windows.', icon: CalendarClock },
];

/** In development the docs run on their own Astro server (npm run dev starts both). */
const DOCS = import.meta.env.DEV ? 'http://localhost:4321/docs/' : '/docs/';

const THEME_ICON = { light: Sun, dark: Moon, midnight: MoonStar };

/** How long the product menu stays open after the pointer leaves, so it can cross the gap into the panel. */
const CLOSE_DELAY = 160;

export function Header({ theme, onTheme }: { theme: Theme; onTheme: (t: Theme) => void }) {
  const [open, setOpen] = useState(false);
  const [product, setProduct] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const productButton = useRef<HTMLButtonElement>(null);
  const closing = useRef<number | undefined>(undefined);
  /** Set when a mouse opened the menu by hovering, so the click that usually follows doesn't close it again. */
  const hovered = useRef(false);

  useEffect(() => {
    if (!open && !product) return;
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (product) {
        setProduct(false);
        productButton.current?.focus();
      } else {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const press = (e: PointerEvent) => {
      if (header.current?.contains(e.target as Node)) return;
      setOpen(false);
      setProduct(false);
    };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', press);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', press);
    };
  }, [open, product]);

  useEffect(() => () => window.clearTimeout(closing.current), []);

  const enter = (e: ReactPointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(closing.current);
    if (!product) hovered.current = true;
    setProduct(true);
  };
  const leave = (e: ReactPointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(closing.current);
    closing.current = window.setTimeout(() => setProduct(false), CLOSE_DELAY);
  };
  const blur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setProduct(false);
  };

  return (
    <header ref={header} className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="wrap flex h-14 items-center gap-4">
        <a href="#top" className="flex items-center gap-2 rounded text-[17px] font-semibold tracking-tight" aria-label="Taverly, back to top">
          <TaverlyMark size={22} />
          Taverly
        </a>
        <nav aria-label="Main" className="ml-4 hidden lg:block">
          <ul className="flex items-center gap-1">
            <li>
              <div onPointerEnter={enter} onPointerLeave={leave} onBlur={blur}>
                <button
                  ref={productButton}
                  type="button"
                  aria-expanded={product}
                  aria-controls="product-menu"
                  onClick={() => {
                    if (hovered.current) {
                      hovered.current = false;
                      return;
                    }
                    setProduct(!product);
                  }}
                  className={`flex items-center gap-1 rounded-md px-2.5 py-1.5 text-sm transition-colors hover:text-ink ${product ? 'text-ink' : 'text-soft'}`}
                >
                  Product
                  <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className={`transition-transform duration-150 motion-reduce:transition-none ${product ? 'rotate-180' : ''}`}
                  />
                </button>
                {product && (
                  <div id="product-menu" className="appear absolute inset-x-0 top-full border-b border-line bg-canvas shadow-lift">
                    <ul className="wrap grid grid-cols-3 gap-1 py-3 xl:grid-cols-6">
                      {PRODUCT.map(({ href, label, detail, icon: Icon }) => (
                        <li key={href} className="min-w-0">
                          <a
                            href={href}
                            onClick={() => {
                              hovered.current = false;
                              setProduct(false);
                            }}
                            className="group flex h-full flex-col gap-3 rounded-lg p-4 transition-colors hover:bg-ink/5 focus-visible:bg-ink/5"
                          >
                            <span className="grid size-9 place-items-center rounded-md border border-line bg-surface text-soft transition-colors group-hover:border-line-strong group-hover:text-ink">
                              <Icon size={18} aria-hidden="true" />
                            </span>
                            <span>
                              <span className="block text-[15px] font-medium text-ink">{label}</span>
                              <span className="mt-1 block text-sm text-pretty text-soft">{detail}</span>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </li>
            <li>
              <a href={DOCS} className="block rounded-md px-2.5 py-1.5 text-sm text-soft transition-colors hover:text-ink">
                Docs
              </a>
            </li>
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Segmented
            label="Theme"
            size="sm"
            value={theme}
            onChange={onTheme}
            options={THEMES.map(({ id, label }) => {
              const Icon = THEME_ICON[id];
              return {
                id,
                title: label,
                label: (
                  <>
                    <Icon size={13} aria-hidden="true" />
                    <span className="max-sm:sr-only">{label}</span>
                  </>
                ),
              };
            })}
          />
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="section-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
            className="-mr-2 grid size-10 place-items-center rounded-md text-soft transition-colors hover:text-ink lg:hidden"
          >
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <nav
        id="section-menu"
        aria-label="Main"
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-b border-line bg-canvas shadow-lift lg:hidden"
      >
        <div className="wrap py-3">
          <h2 className="pt-1 pb-2 text-sm text-faint">Product</h2>
          <ul className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            {PRODUCT.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <a href={href} onClick={() => setOpen(false)} className="flex h-12 items-center gap-3 text-[17px] text-ink">
                  <Icon size={18} aria-hidden="true" className="text-soft" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={DOCS}
            className="mt-2 flex h-12 items-center gap-3 border-t border-line pt-1 text-[17px] text-ink"
          >
            <BookOpen size={18} aria-hidden="true" className="text-soft" />
            Docs
          </a>
        </div>
      </nav>
    </header>
  );
}
