import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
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

function Demo({ topic }: { topic: Topic }) {
  if (topic === "permissions" || topic === "usage") return <ControlDemo topic={topic} />;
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

/** A close-up beside its explanation. Each explanation is the tab for its own close-up. */
export function Control() {
  const { title, topics } = sections.control;
  const [index, setIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const topic = topics[index];
  const onKeyDown = (event: KeyboardEvent) => {
    const last = topics.length - 1;
    const next = { ArrowDown: index === last ? 0 : index + 1, ArrowUp: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setIndex(next);
    tabs.current[next]?.focus();
  };
  return (
    <section id="control" aria-labelledby="control-title" className="border-t border-line py-20 lg:py-28">
      <div className="wrap grid grid-cols-1 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-x-20">
        <div className="lg:order-2">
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
                  onClick={() => setIndex(i)}
                  className={`group block w-full border-l-[3px] py-3 pl-5 text-left transition-colors ${on ? "border-accent" : "border-line-strong hover:border-control"}`}
                >
                  <span className={`block text-lg font-semibold ${on ? "text-ink" : "text-soft group-hover:text-ink"}`}>{tours[item][0]}</span>
                  <span className="mt-1 block text-pretty text-soft">{tours[item][1]}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div id="control-panel" role="tabpanel" aria-labelledby={`control-${topic}`}>
          <Demo key={topic} topic={topic} />
        </div>
      </div>
    </section>
  );
}

/** A pill tab bar. The thumb slides to the chosen tab; arrows, Home and End move between tabs. */
function ViewSwitch({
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
