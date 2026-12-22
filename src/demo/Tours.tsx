import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import ProvidersDemo from "./ProvidersDemo";
import WorkspaceDemo, { type WorkspaceTopic } from "./WorkspaceDemo";
import ControlDemo, { type ControlTopic } from "./ControlDemo";

type Section = "harnesses" | "workflows" | "control";
type Topic = "providers" | WorkspaceTopic | ControlTopic;

const tours: Record<Topic, [label: string, text: string]> = {
  providers: [
    "Providers",
    "Move a conversation from Claude to Codex, and Taverly shows the exact text the new session was given and what stayed behind. It works with the coding harnesses you already use, through their own CLIs and sign-ins, and adds no AI subscription of its own.",
  ],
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
  harnesses: { title: "Switch providers mid-thread, see exactly what carries over", topics: ["providers"] },
  workflows: { title: "Review the work where it happens", topics: ["files", "preview", "terminal", "agents"] },
  control: { title: "Approve what matters, see what it costs", topics: ["permissions", "usage"] },
};

function Demo({ topic }: { topic: Topic }) {
  if (topic === "providers") return <ProvidersDemo />;
  if (topic === "permissions" || topic === "usage") return <ControlDemo topic={topic} />;
  return <WorkspaceDemo topic={topic} />;
}

export function Tours({ section }: { section: Section }) {
  const { title, topics } = sections[section];
  const [index, setIndex] = useState(0);
  const topic = topics[index];
  return (
    <section id={section} aria-labelledby={`${section}-title`} className="border-t border-line py-20 lg:py-28">
      <div className="wrap">
        <h2 id={`${section}-title`} className="title max-w-[22ch]">
          {/* Hyphenated words stay on one line. */}
          {title.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part))}
        </h2>
        {topics.length > 1 && (
          <ViewSwitch
            label={`${title} demonstrations`}
            ids={topics.map((item) => `${section}-${item}`)}
            names={topics.map((item) => tours[item][0])}
            index={index}
            onChange={setIndex}
          />
        )}
        <div
          id={`${section}-panel`}
          role={topics.length > 1 ? "tabpanel" : undefined}
          aria-labelledby={topics.length > 1 ? `${section}-${topic}` : undefined}
        >
          <p className="lede mt-5 mb-10">{tours[topic][1]}</p>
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
