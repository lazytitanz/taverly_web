import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import WorkspaceDemo, { type WorkspaceTopic } from "./WorkspaceDemo";
import ControlDemo, { type ControlTopic } from "./ControlDemo";

type Section = "workflows" | "control";
type Topic = WorkspaceTopic | ControlTopic;

const tours: Record<Topic, [label: string, text: string]> = {
  agents: ["Subagents", "Follow agents from different providers as they work, open any one to read its conversation, and see which need you."],
  files: ["Files", "Browse the project, read and edit files in tabs, and see every change as a diff beside the conversation. Type @ and a file name in any message to point an agent at a file."],
  preview: ["Browser", "Open the running project in the integrated browser and check it at desktop, tablet and phone widths."],
  terminal: [
    "Terminal",
    "Keep your own shell beside the conversation. It opens in the project's folder, and agents can't see it or type into it.",
  ],
  permissions: [
    "Permissions",
    "Choose a permission mode per thread. Safe operations inside the project can go ahead on their own; everything else asks, showing exactly what will run. Modes decide what needs your approval. They don't sandbox the agent.",
  ],
  usage: ["Usage", "See what is left on the plans that report it and when they reset, then the tokens behind it and what they would cost at API prices."],
};

const sections: Record<Section, { title: string; topics: Topic[] }> = {
  workflows: { title: "Review the work where it happens", topics: ["files", "preview", "terminal", "agents"] },
  control: { title: "Approve what matters, see what it costs", topics: ["permissions", "usage"] },
};

function Demo({ topic, short }: { topic: Topic; short?: boolean }) {
  if (topic === "permissions" || topic === "usage") return <ControlDemo topic={topic} short={short} />;
  return <WorkspaceDemo topic={topic} />;
}

/** The tools of the workspace, one full window at a time. The handoff line ends inside it. */
export function Workflows() {
  const { title, topics } = sections.workflows;
  const [index, setIndex] = useState(0);
  const topic = topics[index];
  return (
    <section id="workflows" aria-labelledby="workflows-title" className="border-t border-line py-20 lg:py-28">
      <div className="wrap">
        <div className="relative">
          <i className="line-rail" aria-hidden="true" />
          <h2 id="workflows-title" className="title max-w-[18ch]">
            {title}
          </h2>
          <ViewSwitch
            label={`${title} demonstrations`}
            ids={topics.map((item) => `workflows-${item}`)}
            names={topics.map((item) => tours[item][0])}
            index={index}
            onChange={setIndex}
          />
          <div id="workflows-panel" role="tabpanel" aria-labelledby={`workflows-${topic}`}>
            <p className="lede mt-5 mb-10 lg:min-h-[7.25rem] lg:max-w-[min(29rem,38%)] xl:max-w-[29rem]">{tours[topic][1]}</p>
            <div className="relative z-1">
              <Demo key={topic} topic={topic} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Room to hold the section still while the page scrolls through its close-ups. */
const holdQuery = "(min-width: 1024px) and (min-height: 640px)";

/**
 * Close-ups beside their explanations. Where a close-up fits the window, the section stays put while the page
 * scrolls from one to the next, then lets go. The page's own scrolling does it, so wheel, keys, touch and the
 * scrollbar all behave as usual. Elsewhere the close-ups simply follow one another.
 */
export function Control() {
  const { title, topics } = sections.control;
  const [holds, setHolds] = useState(() => typeof matchMedia !== "undefined" && matchMedia(holdQuery).matches);
  const [index, setIndex] = useState(0);
  const section = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const topic = topics[index];

  useEffect(() => {
    const media = matchMedia(holdQuery);
    const change = () => setHolds(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    if (!holds) return;
    const follow = () => {
      const box = section.current!.getBoundingClientRect();
      const along = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight))) * topics.length;
      const at = Math.min(topics.length - 1, Math.floor(along));
      setIndex(at);
      section.current!.style.setProperty("--along", String(along - at));
    };
    follow();
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", follow);
    return () => {
      removeEventListener("scroll", follow);
      removeEventListener("resize", follow);
    };
  }, [holds, topics.length]);

  /** Goes to where the page shows this close-up, so scrolling carries on from there. */
  const show = (i: number) => {
    const box = section.current!.getBoundingClientRect();
    const room = box.height - innerHeight;
    const held = box.top <= 0 && -box.top <= room;
    scrollTo({ top: scrollY + box.top + (room * (i + 0.15)) / topics.length, behavior: held ? "instant" : "auto" });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const last = topics.length - 1;
    const next = { ArrowDown: index === last ? 0 : index + 1, ArrowUp: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    show(next);
    tabs.current[next]?.focus({ preventScroll: true });
  };

  if (!holds)
    return (
      <section ref={section} id="control" aria-labelledby="control-title" className="border-t border-line py-20 lg:py-28">
        <div className="wrap">
          <h2 id="control-title" className="title max-w-[18ch]">
            {title}
          </h2>
          {topics.map((item) => (
            <div key={item} className="mt-10 max-w-[680px]">
              <h3 className="text-lg font-semibold">{tours[item][0]}</h3>
              <p className="mt-1 mb-6 text-pretty text-soft">{tours[item][1]}</p>
              <Demo topic={item} />
            </div>
          ))}
        </div>
      </section>
    );

  return (
    // Links here land where the section takes hold, under the page's 5rem of scroll padding.
    <section ref={section} id="control" aria-labelledby="control-title" className="h-[190svh] scroll-mt-[-5rem] border-t border-line">
      <div className="sticky top-0 flex h-svh items-center pt-14">
        <div className="wrap grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-center gap-x-20">
          <div className="order-2">
            <h2 id="control-title" className="title">
              {title}
            </h2>
            <div role="tablist" aria-orientation="vertical" aria-labelledby="control-title" onKeyDown={onKeyDown} className="mt-9">
              {topics.map((item, i) => {
                const on = i === index;
                return (
                  <button
                    key={item}
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    id={`control-${item}`}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    aria-controls="control-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => show(i)}
                    className="group relative block w-full border-l-[3px] border-line-strong py-3 pl-5 text-left transition-colors hover:border-control"
                  >
                    {/* Fills as the page scrolls, so a section that stands still still answers. */}
                    {on && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 -left-[3px] w-[3px] origin-top bg-accent"
                        style={{ transform: "scaleY(calc(0.2 + 0.8 * var(--along, 0)))" }}
                      />
                    )}
                    <span className={`block text-lg font-semibold ${on ? "text-ink" : "text-soft group-hover:text-ink"}`}>{tours[item][0]}</span>
                    <span className="mt-1 block text-pretty text-soft">{tours[item][1]}</span>
                  </button>
                );
              })}
            </div>
          </div>
          {/* Never taller than the room under the header: the close-up is 680 by 640, with a caption below. */}
          <div id="control-panel" role="tabpanel" aria-labelledby={`control-${topic}`} className="w-full max-w-[calc((100svh-10rem)*1.0625)]">
            <div key={topic} className="appear">
              <Demo topic={topic} short />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A pill tab bar. The thumb slides to the chosen tab; arrows, Home and End move between tabs. */
export function ViewSwitch({
  label,
  ids,
  names,
  index,
  onChange,
}: {
  label: string;
  ids: string[];
  names: string[];
  index: number;
  onChange: (i: number) => void;
}) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const thumb = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const place = () => {
      const tab = tabs.current[index];
      if (!tab || !thumb.current) return;
      thumb.current.style.width = `${tab.offsetWidth}px`;
      thumb.current.style.transform = `translateX(${tab.offsetLeft}px)`;
    };
    place();
    const observer = new ResizeObserver(place);
    tabs.current.forEach((tab) => tab && observer.observe(tab));
    return () => observer.disconnect();
  }, [index]);
  const onKeyDown = (event: KeyboardEvent) => {
    const last = names.length - 1;
    const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[
      event.key
    ];
    if (next === undefined) return;
    event.preventDefault();
    onChange(next);
    tabs.current[next]?.focus();
  };
  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="relative mt-7 inline-flex max-w-full items-center overflow-x-auto rounded-full border border-line bg-ink/[0.04] p-1 [scrollbar-width:none]"
    >
      <span
        ref={thumb}
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-0 rounded-full border border-line-strong bg-selected transition-[transform,width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]"
      />
      {names.map((name, i) => (
        <button
          key={ids[i]}
          ref={(el) => {
            tabs.current[i] = el;
          }}
          id={ids[i]}
          type="button"
          role="tab"
          aria-selected={i === index}
          aria-controls={`${ids[i].split("-")[0]}-panel`}
          tabIndex={i === index ? 0 : -1}
          onClick={() => onChange(i)}
          className={`relative grid h-9 shrink-0 rounded-full px-4 text-[15px] whitespace-nowrap transition-colors focus-visible:rounded-full focus-visible:outline-offset-[-2px] ${
            i === index ? "font-semibold text-ink" : "text-soft hover:text-ink"
          }`}
        >
          {/* The bold copy holds the width, so choosing a tab never moves its neighbours. */}
          <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-semibold">
            {name}
          </span>
          <span className="col-start-1 row-start-1 self-center">{name}</span>
        </button>
      ))}
    </div>
  );
}
