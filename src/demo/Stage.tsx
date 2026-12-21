import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { MousePointer2, Pause, Play } from "lucide-react";
import type { PlayControl } from "./playback";

export type Size = readonly [width: number, height: number];

/**
 * Lays a demonstration out at a fixed logical size and scales it uniformly to the space available,
 * so text, icons and chrome keep the proportions they have in the desktop application.
 * Narrow columns switch to a compact layout rather than shrinking the wide one past legibility.
 * Phones get their own layout at close to full size: one panel, with secondary details left out.
 */
export function Stage({
  wide,
  compact,
  phone,
  frame,
  label,
  caption,
  control,
  children,
}: {
  wide: Size;
  /** Used below 900 CSS pixels, as the app lays out a narrow window. */
  compact?: Size;
  /** Minimum logical width and fixed height below 640 CSS pixels. Wider phones add width, not scale. */
  phone?: Size;
  frame: RefObject<HTMLDivElement | null>;
  label: string;
  caption: string;
  control?: PlayControl;
  /** `phone` is the logical width of a phone layout, or 0. */
  children: (compact: boolean, phone: number) => ReactNode;
}) {
  const outer = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = outer.current!;
    setWidth(el.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const narrow = Boolean(compact) && width > 0 && width < 900;
  const small = narrow && Boolean(phone) && width < 640;
  const [w, h] = small ? [Math.max(phone![0], width), phone![1]] : narrow ? compact! : wide;
  const scale = width ? width / w : 1;
  return (
    <figure className="demo" aria-label={label} data-paused={control?.paused || undefined}>
      <div ref={outer} className="stage" style={{ aspectRatio: `${w} / ${h}` }}>
        <div
          ref={frame}
          className="stage-inner"
          data-compact={narrow || undefined}
          data-phone={small || undefined}
          style={{ width: w, height: h, transform: `scale(${scale})`, visibility: width ? undefined : "hidden" }}
          aria-hidden="true"
          inert
        >
          {children(narrow, small ? w : 0)}
        </div>
      </div>
      <figcaption>
        <p>
          <span>Sample data</span> {caption}
        </p>
        {control && (
          <button type="button" onClick={control.toggle} aria-label={`${control.paused ? "Play" : "Pause"} demonstration: ${label}`}>
            {control.paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            {control.paused ? "Play" : "Pause"}
          </button>
        )}
      </figcaption>
    </figure>
  );
}

export function Pointer({ pointer }: { pointer: RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={pointer} className="demo-pointer">
      <MousePointer2 />
    </div>
  );
}
