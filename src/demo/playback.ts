import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

export interface Beat<V extends string = string> {
  view: V;
  /** Short description of what the frame shows, read out to assistive technology. */
  caption: string;
  /** The `data-hit` element the pointer rests on before the next beat. */
  target?: string;
  duration?: number;
}

export interface PlayControl {
  paused: boolean;
  toggle: () => void;
}

const motionQuery = "(prefers-reduced-motion: reduce)";

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof matchMedia !== "undefined" && matchMedia(motionQuery).matches);
  useEffect(() => {
    const media = matchMedia(motionQuery);
    const change = () => setReduced(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  return reduced;
}

/**
 * Steps through a script while the demonstration is visible, the page is in front and motion is allowed.
 * Time left on a beat is kept while paused, so scrolling away and back resumes where it stopped.
 * With reduced motion the script rests on its `still` beat.
 */
export function usePlayback<V extends string>(
  script: Beat<V>[],
  frame: RefObject<HTMLElement | null>,
  still = script.length - 1,
) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(() => typeof document === "undefined" || !document.hidden);
  const [paused, setPaused] = useState(false);
  const remaining = useRef<{ step: number; ms: number } | null>(null);
  const playing = visible && active && !reduced && !paused;
  const scene = script[reduced ? still : step];

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.35), {
      threshold: [0, 0.35, 0.6],
    });
    observer.observe(el);
    const visibility = () => setActive(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [frame]);

  useEffect(() => {
    if (remaining.current?.step !== step) remaining.current = { step, ms: scene.duration ?? 2800 };
    if (!playing) return;
    const start = performance.now();
    const timer = setTimeout(() => setStep((s) => (s + 1) % script.length), remaining.current.ms);
    return () => {
      clearTimeout(timer);
      if (remaining.current) remaining.current.ms = Math.max(1, remaining.current.ms - (performance.now() - start));
    };
  }, [playing, step, scene, script.length]);

  /** For the stage's pause button. Absent when the script is already at rest. */
  const control: PlayControl | undefined = reduced ? undefined : { paused, toggle: () => setPaused((p) => !p) };
  return { scene, view: scene.view, step, playing, reduced, control };
}

/** Moves the demonstration pointer onto the current target, in the stage's unscaled coordinates. */
export function usePointer(
  frame: RefObject<HTMLElement | null>,
  pointer: RefObject<HTMLElement | null>,
  target: string | undefined,
  enabled: boolean,
) {
  useLayoutEffect(() => {
    const root = frame.current;
    const cursor = pointer.current;
    if (!root || !cursor) return;
    let aimed: HTMLElement | null = null;
    const place = () => {
      const el = target ? root.querySelector<HTMLElement>(`[data-hit="${target}"]`) : null;
      if (!el || !enabled) {
        cursor.style.opacity = "0";
        return;
      }
      if (aimed !== el) {
        aimed?.removeAttribute("data-aimed");
        el.dataset.aimed = "";
        aimed = el;
      }
      const a = root.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      if (!b.width || !a.width) {
        cursor.style.opacity = "0";
        return;
      }
      const scale = a.width / root.offsetWidth;
      const x = (b.left - a.left + b.width * 0.55) / scale;
      const y = (b.top - a.top + b.height * 0.6) / scale;
      cursor.style.opacity = "1";
      cursor.style.transform = `translate(${x}px, ${y}px)`;
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(root);
    const content = new MutationObserver(place);
    content.observe(root, { childList: true, subtree: true });
    return () => {
      resize.disconnect();
      content.disconnect();
      aimed?.removeAttribute("data-aimed");
    };
  }, [frame, pointer, target, enabled]);
}

/** Reveals text a few characters at a time while playing. Shows all of it otherwise. */
export function useTyped(text: string, playing: boolean, reduced: boolean, speed = 4) {
  const [length, setLength] = useState(0);
  useEffect(() => setLength(0), [text]);
  useEffect(() => {
    if (!playing || length >= text.length) return;
    const timer = setTimeout(() => setLength((n) => Math.min(n + speed, text.length)), 34);
    return () => clearTimeout(timer);
  }, [playing, length, text, speed]);
  return reduced ? text : text.slice(0, length);
}
