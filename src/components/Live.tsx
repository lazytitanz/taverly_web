import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { ViewSwitch } from '../demo/Tours';
import './live.css';

const SCENES = [
  {
    id: 'review',
    name: 'Comment',
    text: 'Comment on any line an agent changed. It answers beside the code, and the comment stays open until you resolve it.',
  },
  {
    id: 'revert',
    name: 'Revert',
    text: 'Take back one change, a file or a whole turn. You see the result before anything is written, and you can undo it.',
  },
  {
    id: 'history',
    name: 'Git history',
    text: 'See how branches, merges and worktrees fit together, then open any commit to read what it changed.',
  },
] as const;

/** The window the app is laid out for. Below this column width it gets its own size, and uses its one-panel layout. */
const WINDOW = [1280, 760] as const;
const SCALED_FROM = 860;
/** Tall enough for a panel, short enough to scroll past. */
const NARROW_HEIGHT = 620;

type Message = { from: 'taverly-live' } & ({ type: 'ready' } | { type: 'say'; text: string } | { type: 'end' });

/** The app itself, on sample data (see live/). It plays through a scene until the visitor takes over. */
export function Live() {
  const [index, setIndex] = useState(0);
  const scene = SCENES[index];
  return (
    <section id="changes" aria-labelledby="changes-title" className="border-t border-line py-20 lg:py-28">
      <div className="wrap">
        <h2 id="changes-title" className="title max-w-[20ch]">
          Keep the changes you want, send back the rest
        </h2>
        <ViewSwitch label="Demonstrations of reviewing changes" ids={SCENES.map(({ id }) => `changes-${id}`)} names={SCENES.map(({ name }) => name)} index={index} onChange={setIndex} />
        <div id="changes-panel" role="tabpanel" aria-labelledby={`changes-${scene.id}`}>
          <p className="lede mt-5 mb-10 sm:min-h-[3.6rem]">{scene.text}</p>
          <Player key={scene.id} scene={scene.id} name={scene.name} />
        </div>
      </div>
    </section>
  );
}

function Player({ scene, name }: { scene: string; name: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [width, setWidth] = useState(0);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [run, setRun] = useState(0);
  const [stage, setStage] = useState<'loading' | 'playing' | 'ended' | 'taken'>('loading');
  const [said, setSaid] = useState('');
  // Someone who asked for less motion starts it themselves.
  const [paused, setPaused] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);

  useLayoutEffect(() => {
    const el = outer.current!;
    setWidth(el.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(el);
    // Nothing is downloaded until it is about to be seen.
    const close = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '500px' });
    close.observe(el);
    const seen = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    seen.observe(el);
    return () => [observer, close, seen].forEach((item) => item.disconnect());
  }, []);

  useEffect(() => {
    const listen = (event: MessageEvent<Message>) => {
      if (event.origin !== location.origin || event.source !== frame.current?.contentWindow || event.data?.from !== 'taverly-live') return;
      if (event.data.type === 'ready') setStage('playing');
      else if (event.data.type === 'say') setSaid(event.data.text);
      else setStage((now) => (now === 'taken' ? now : 'ended'));
    };
    addEventListener('message', listen);
    return () => removeEventListener('message', listen);
  }, []);

  const tell = (message: 'play' | 'pause' | 'take') => frame.current?.contentWindow?.postMessage(message, location.origin);
  useEffect(() => {
    if (stage === 'playing') tell(paused || !inView ? 'pause' : 'play');
  }, [stage, paused, inView, run]);

  const take = () => {
    tell('take');
    setStage('taken');
    frame.current?.focus({ preventScroll: true });
  };
  const again = () => {
    setRun(run + 1);
    setStage('loading');
    setSaid('');
    setPaused(false);
  };

  const scaled = width >= SCALED_FROM;
  const [w, h] = scaled ? WINDOW : [width, NARROW_HEIGHT];
  const taken = stage === 'taken';
  const loading = stage === 'loading';
  return (
    <figure className="demo live" aria-label={`${name}, in Taverly itself`}>
      <div ref={outer} className="stage" style={scaled || !width ? { aspectRatio: `${WINDOW[0]} / ${WINDOW[1]}` } : { height: h }}>
        {near && width > 0 && (
          <iframe
            key={run}
            ref={frame}
            src={`/live.html?scene=${scene}`}
            title={`Taverly on sample data: ${name}`}
            inert={!taken}
            style={{ width: w, height: h, transform: scaled ? `scale(${width / w})` : undefined, opacity: loading ? 0 : 1 }}
          />
        )}
        {loading && <p className="live-wait">Opening Taverly</p>}
        {/* Pressing the app itself takes over too. The button for it is below. */}
        {!taken && !loading && (
          <div className="live-cover" onClick={take} />
        )}
      </div>
      <figcaption>
        <p aria-live={paused || taken ? 'polite' : 'off'}>{taken ? 'You have the controls. This is the real app on sample data.' : said || 'The real app, on sample data.'}</p>
        <div className="flex shrink-0 gap-1">
          {stage === 'playing' && (
            <button type="button" onClick={() => setPaused(!paused)} title={paused ? 'Play' : 'Pause'} aria-label={`${paused ? 'Play' : 'Pause'} demonstration: ${name}`}>
              {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
            </button>
          )}
          {!taken && !loading && (
            <button type="button" className="live-button" onClick={take}>
              Try it yourself
            </button>
          )}
          {(taken || stage === 'ended') && (
            <button type="button" className="live-button" onClick={again}>
              <RotateCcw size={15} aria-hidden="true" />
              Play again
            </button>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
