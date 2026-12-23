// Presentation copies of desktop components. Markup and classes follow packages/web in the app; no store or IPC.
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUp,
  AtSign,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Clock,
  Copy,
  FileCode,
  FileDiff,
  FolderPlus,
  FolderTree,
  GitBranch,
  GitFork,
  Globe,
  Link2,
  ListTree,
  Maximize2,
  Minus,
  PanelRightClose,
  PanelRightOpen,
  Paperclip,
  Plus,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Square,
  SquarePen,
  X,
} from "lucide-react";
import { BrandIcon, TaverlyMark, type IconKey } from "../components/Brand";
import { FileTypeIcon } from "./FileMark";
import { ProjectIcon } from "./ProjectIcon";

export type Tone = "ok" | "live" | "warn" | "bad" | "off";
const TONE_TEXT: Record<Tone, string> = {
  ok: "text-ok",
  live: "text-accent",
  warn: "text-warn",
  bad: "text-bad",
  off: "text-faint",
};

export const Lamp = ({ tone, className = "" }: { tone: Tone; className?: string }) => (
  <span className={`lamp ${TONE_TEXT[tone]} ${className}`} data-tone={tone} />
);

export const Status = ({ tone, children, className = "" }: { tone: Tone; children: ReactNode; className?: string }) => (
  <span className={`inline-flex shrink-0 items-center gap-1.5 text-sm whitespace-nowrap ${TONE_TEXT[tone]} ${className}`}>
    <Lamp tone={tone} />
    {children}
  </span>
);

export const Tag = ({ children, mono }: { children: ReactNode; mono?: boolean }) => (
  <span
    className={`inline-flex max-w-full shrink-0 items-center gap-1 truncate rounded border border-line bg-inset px-1.5 py-px text-xs text-soft ${mono ? "font-mono" : ""}`}
  >
    {children}
  </span>
);

export const Button = ({
  children,
  primary,
  icon,
  hit,
  className = "",
}: {
  children: ReactNode;
  primary?: boolean;
  icon?: ReactNode;
  hit?: string;
  className?: string;
}) => (
  <span
    data-hit={hit}
    className={`inline-flex min-h-8 shrink-0 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap ${
      primary ? "bg-accent text-on-accent" : "border border-line-strong bg-raised text-ink"
    } ${className}`}
  >
    {icon}
    {children}
  </span>
);

/** Window frame with the integrated Windows caption buttons. */
export function Window({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`win relative flex h-full overflow-hidden rounded-[10px] border border-line-strong bg-surface ${className}`}>
      {children}
      <div className="phone:hidden absolute top-0 right-0 z-2 flex h-10 w-[138px] items-center justify-around text-soft">
        <Minus size={14} />
        <Square size={11} />
        <X size={14} />
      </div>
    </div>
  );
}

export interface SideThread {
  title: string;
  meta: string;
  icon: IconKey;
  model: string;
  picked?: boolean;
  busy?: boolean;
  /** Lines changed so far. Shown at rest, when there is no branch to name. */
  changed?: [added: number, removed: number];
  /** Subagents still working. */
  active?: number;
  branch?: string;
}

const Reading = ({ name, value, of, part }: { name: string; value: string; of?: string; part: number }) => (
  <span className="flex items-center gap-1.5 text-faint">
    <svg viewBox="0 0 16 16" width="13" height="13" className="-rotate-90">
      <circle cx="8" cy="8" r="6.5" fill="none" stroke="var(--line-strong)" strokeWidth="2" />
      <circle cx="8" cy="8" r="6.5" fill="none" stroke="var(--soft)" strokeWidth="2" pathLength="100" strokeDasharray={`${part} 100`} />
    </svg>
    {name}
    <span className="ml-1 font-semibold text-ink">
      {value}
      {of && <span className="font-normal text-faint"> / {of}</span>}
    </span>
  </span>
);

export function Sidebar({ threads }: { threads: SideThread[] }) {
  return (
    <aside className="flex w-68 shrink-0 flex-col border-r border-line bg-canvas text-sm">
      <p className="heading flex items-center gap-2.5 px-4 pt-3 pb-2.5 text-lg">
        <TaverlyMark size={24} /> Taverly
      </p>
      <p className="mx-2 flex h-9 items-center gap-2.5 px-2 font-medium">
        <Search size={16} className="text-faint" /> <span className="flex-1">Search</span>
        <span className="rounded border border-line-strong px-1.5 py-0.5 text-[11px] font-normal text-soft">Ctrl+K</span>
      </p>
      <div className="mx-2 mt-2 flex items-center gap-1 border-y border-line py-1.5 pr-1.5 pl-2">
        <ProjectIcon name="fieldnotes" size={18} />
        <span className="ml-1.5 flex-1 font-medium">fieldnotes</span>
        <ChevronsUpDown size={14} className="text-faint" />
        <span className="grid size-8 place-items-center text-accent">
          <SquarePen size={16} />
        </span>
        <FolderPlus size={16} className="text-faint" />
      </div>
      <ul className="space-y-1 p-2">
        {threads.map((thread) => (
          <li
            key={thread.title}
            className={`rounded-lg px-2.5 py-2 ${thread.picked ? "bg-selected shadow-[0_0_0_1px_var(--line-strong)]" : ""}`}
          >
            <p className="flex h-5 items-center gap-2 text-xs text-faint">
              <ProjectIcon name="fieldnotes" size={17} /> <span className="flex-1">fieldnotes</span> {thread.meta}
            </p>
            <p className={`mt-0.5 truncate ${thread.picked ? "font-semibold" : "font-medium text-soft"}`}>{thread.title}</p>
            <p className="mt-0.5 flex h-5 items-center gap-2 text-xs text-faint">
              <span className={`flex min-w-0 flex-1 items-center gap-1.5 ${thread.busy ? "text-accent" : ""}`}>
                {thread.busy ? <span className="box-loader" /> : thread.branch && <GitBranch size={13} className="shrink-0" />}
                {(thread.busy || thread.branch) && <span className="truncate">{thread.branch ?? "Working"}</span>}
                {!thread.busy && thread.changed && (
                  <>
                    <FileDiff size={14} className="shrink-0" />
                    {!thread.branch && (
                      <span className="flex gap-1.5 tabular-nums">
                        <span className="text-ok">+{thread.changed[0]}</span>
                        <span className="text-bad">−{thread.changed[1]}</span>
                      </span>
                    )}
                  </>
                )}
              </span>
              {thread.active ? (
                <span className="flex items-center gap-1 text-accent tabular-nums">
                  <Lamp tone="live" className="!size-1.5" /> {thread.active} active
                </span>
              ) : null}
              <BrandIcon icon={thread.icon} size={14} />
              {!thread.active && <span className="-ml-0.5 truncate">{thread.model}</span>}
            </p>
          </li>
        ))}
      </ul>
      <footer className="mt-auto border-t border-line p-2 text-faint">
        <div className="mb-1 flex items-center gap-2.5 border-b border-line px-2 pt-1.5 pb-2.5 text-xs tabular-nums">
          <Reading name="CPU" value="8%" part={8} />
          <span className="h-3.5 w-px bg-line" />
          <Reading name="RAM" value="6.2" of="16 GB" part={39} />
        </div>
        <div className="flex items-center gap-1">
          {[Settings, ChartNoAxesCombined, GitBranch].map((Icon, i) => (
            <span key={i} className="grid size-9 place-items-center">
              <Icon size={16} />
            </span>
          ))}
        </div>
      </footer>
    </aside>
  );
}

/** The thread's header row. `beside` is an open workspace, which carries the window buttons itself. */
export function ChatHeader({
  title,
  beside = false,
  pad = !beside,
  subagents,
}: {
  title: string;
  beside?: boolean;
  pad?: boolean;
  subagents?: { count: number; live?: boolean };
}) {
  return (
    <header className={`flex h-10 shrink-0 items-center gap-2 border-b border-line pr-3 pl-4 text-sm ${pad ? "pr-[150px] phone:pr-4" : ""}`}>
      <span className="flex items-center gap-1.5 text-soft">
        <ProjectIcon name="fieldnotes" size={17} /> <span className="phone:hidden">fieldnotes</span>
        <ChevronRight size={14} className="text-faint" />
      </span>
      <b className="min-w-0 flex-1 truncate font-semibold">{title}</b>
      <span className="phone:hidden flex shrink-0 items-center gap-3 text-faint">
        {subagents && (
          <span className="flex items-center gap-1 text-xs tabular-nums">
            <GitFork size={15} /> {subagents.count}
            {subagents.live && <Lamp tone="live" className="!size-1.5" />}
          </span>
        )}
        <FolderTree size={16} />
        <GitBranch size={16} />
        <Globe size={16} />
        <span className="h-3.5 w-px bg-line-strong" />
        {beside ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}
      </span>
    </header>
  );
}

export function ModelTrigger({
  icon,
  name,
  level,
  open,
  hit = "model",
}: {
  icon: IconKey;
  name: string;
  level?: string;
  open?: boolean;
  hit?: string;
}) {
  return (
    <span
      data-hit={hit}
      className={`flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm text-soft ${open ? "bg-ink/8 text-ink" : ""}`}
    >
      <BrandIcon icon={icon} size={15} />
      <span className="flex min-w-0 whitespace-pre">
        <span className="truncate font-medium text-ink">{name}</span>
        {level && <span className="shrink-0"> · {level}</span>}
      </span>
      <ChevronDown size={13} className={`shrink-0 text-faint ${open ? "rotate-180" : ""}`} />
    </span>
  );
}

/** The files and folders `@` offers, beside the letters typed so far. */
export function MentionMenu({ files }: { files: { name: string; folder: string }[] }) {
  return (
    <span className="appear absolute top-full -left-2.5 z-20 mt-1.5 flex w-72 flex-col overflow-hidden rounded-lg border border-line-strong bg-raised px-1 pb-1 text-sm shadow-lift">
      <span className="px-2 pt-2 pb-1 text-xs text-faint">Files and folders</span>
      {files.map((f, i) => (
        <span key={f.name} data-hit={i ? undefined : "mention"} className={`flex items-center gap-2 rounded-md px-2 py-1 ${i ? "" : "bg-ink/9"}`}>
          <FileTypeIcon name={f.name} /> <span className="text-ink">{f.name}</span>
          <span className="truncate text-xs text-faint">{f.folder}</span>
        </span>
      ))}
    </span>
  );
}

export function Composer({
  text,
  placeholder = "Message Claude",
  busy,
  home,
  model = <ModelTrigger icon="claude" name="Claude Opus 5.5" level="High" />,
  children,
  className = "",
}: {
  /** A draft being written. The composer is focused while there is one. */
  text?: ReactNode;
  placeholder?: string;
  busy?: boolean;
  /** The start page's composer: the project sits in it, and it is a little taller. */
  home?: boolean;
  model?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const writing = text !== undefined;
  return (
    <div
      className={`relative rounded-2xl border bg-raised shadow-lift ${writing ? "border-accent ring-2 ring-accent/15" : "border-line-strong"} ${className}`}
    >
      <div className={`text-[15.5px] leading-relaxed ${home ? "min-h-[86px] px-5 pt-4 phone:px-4" : "min-h-11 px-4 pt-3.5"} pb-1.5 ${writing ? "text-ink" : "text-faint"}`}>
        {writing ? text : placeholder}
      </div>
      <div className="flex items-center gap-1 px-2.5 pt-1 pb-2.5">
        <span className="grid size-8 shrink-0 place-items-center text-faint">
          <Paperclip size={16} />
        </span>
        {home && (
          <span className="mr-auto flex items-center gap-1.5 px-2 text-sm text-soft">
            <ProjectIcon name="fieldnotes" size={16} /> <span className="phone:hidden">fieldnotes</span>
            <ChevronDown size={13} className="text-faint" />
          </span>
        )}
        {model}
        {!home && (
          <span data-hit="mode" className="grid size-8 shrink-0 place-items-center rounded-full text-faint">
            <ShieldCheck size={16} />
          </span>
        )}
        <span
          data-hit="send"
          className={`${home ? "ml-1" : "ml-auto"} grid size-9 shrink-0 place-items-center rounded-full ${
            busy ? "bg-ink text-surface" : writing ? "bg-accent text-on-accent" : "bg-inset text-faint"
          }`}
        >
          {busy ? <Square size={12} fill="currentColor" /> : <ArrowUp size={17} strokeWidth={2.2} />}
        </span>
      </div>
      {children}
    </div>
  );
}

export const Prompt = ({ children }: { children: ReactNode }) => (
  <p className="mb-4 rounded-lg border border-line bg-inset px-4 py-3 text-[15px] leading-relaxed">{children}</p>
);

/** Who is answering, and for how long. A turn still going has a rule under it. */
export const By = ({ icon, name, worked, working }: { icon: IconKey; name: string; worked?: string; working?: string }) => (
  <p className={`mb-2 flex items-center gap-2 text-sm text-soft ${working ? "border-b border-line pb-2" : ""}`}>
    <BrandIcon icon={icon} size={15} /> <span className="flex-1">{name}</span>
    {working && <span className="text-xs font-medium text-accent tabular-nums">Working for {working}</span>}
    {worked && (
      <span className="flex items-center gap-1 text-xs text-faint tabular-nums">
        <Clock size={12} /> Worked for {worked}
      </span>
    )}
  </p>
);

/** The last line of a turn that is still going. */
export const Tail = ({ children }: { children: ReactNode }) => (
  <p className="mt-2 flex min-h-7 items-center gap-1.5 text-xs font-medium text-accent">
    <span className="spinner" /> {children}
  </p>
);

export function ToolRow({ done = true, children, note }: { done?: boolean; children: ReactNode; note?: ReactNode }) {
  return (
    <p className="flex min-w-0 items-center gap-2 py-1 text-[13px] text-soft">
      {done ? <Check size={14} className="shrink-0 text-ok" /> : <span className="spinner shrink-0" />}
      <span className="min-w-0 truncate">{children}</span>
      {note && <span className="ml-auto shrink-0 text-xs text-faint">{note}</span>}
    </p>
  );
}

export interface Agent {
  icon: IconKey;
  provider: string;
  title: string;
  status: "running" | "completed" | "attention";
  elapsed: string;
  branch?: string;
}

const AGENT_STATUS = {
  running: { tone: "live", text: "Running" },
  completed: { tone: "ok", text: "Completed" },
  attention: { tone: "warn", text: "Needs approval" },
} as const;

export const AgentBadge = ({ icon }: { icon: IconKey }) => (
  <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line-strong bg-inset ring-2 ring-raised">
    <BrandIcon icon={icon} size={16} />
  </span>
);

export function DelegationCard({ agents, hit }: { agents: Agent[]; hit?: string }) {
  const running = agents.filter((a) => a.status === "running").length;
  const done = agents.filter((a) => a.status === "completed").length;
  const summary = [running && `${running} running`, done && `${done} completed`].filter(Boolean).join(" · ");
  return (
    <div data-hit={hit} className="my-3 flex items-center gap-3 rounded-lg border border-line-strong bg-raised px-3 py-2.5">
      <span className="flex -space-x-2">
        {agents.map((a) => (
          <AgentBadge key={a.title} icon={a.icon} />
        ))}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-3 text-sm">
          <b className="font-semibold">{agents.length} subagents</b>
          <span className={`text-xs ${running ? "text-accent" : "text-soft"}`}>{summary}</span>
        </p>
        <p className="truncate text-xs text-faint">{agents.map((a) => a.title).join(", ")}</p>
      </div>
      <ChevronRight size={16} className="text-faint" />
    </div>
  );
}

export function AgentRow({ agent, hit }: { agent: Agent; hit?: string }) {
  const status = AGENT_STATUS[agent.status];
  return (
    <li data-hit={hit} className="px-3 py-2.5">
      <div className="flex min-w-0 items-start gap-2.5">
        <span className="mt-0.5">
          <BrandIcon icon={agent.icon} size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-3">
            <h3 className="min-w-0 flex-1 truncate text-sm font-medium">{agent.title}</h3>
            <span className="text-xs text-faint tabular-nums">{agent.elapsed}</span>
            {agent.status === "attention" ? (
              <span className="shrink-0 text-xs font-medium text-warn">{status.text}</span>
            ) : (
              <Status tone={status.tone} className="!text-xs">
                {status.text}
              </Status>
            )}
          </div>
          <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-faint">
            <span className="shrink-0">{agent.provider}</span>
            {agent.branch && (
              <Tag mono>
                <GitBranch size={11} className="shrink-0" /> {agent.branch}
              </Tag>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

export interface WorkTab {
  title: string;
  icon: ReactNode;
  active?: boolean;
  dirty?: boolean;
  lamp?: Tone;
  hit?: string;
}

/** The workspace tab bar: rounded tabs on the canvas strip, a new-tab button at the end. */
export function TabBar({ tabs, pad, menu }: { tabs: WorkTab[]; pad?: boolean; menu?: ReactNode }) {
  return (
    <div className={`flex h-10 shrink-0 items-center gap-1 border-b border-line bg-canvas px-1.5 ${pad ? "pr-[146px] phone:pr-1.5" : ""}`}>
      {tabs.map((tab) => (
        <span
          key={tab.title}
          data-hit={tab.hit}
          className={`flex h-7.5 max-w-52 min-w-0 shrink-0 phone:max-w-40 items-center gap-1.5 rounded-md pr-1.5 pl-2 text-[13px] ${
            tab.active ? "bg-selected font-medium text-ink shadow-[0_0_0_1px_var(--line-strong)]" : "text-soft"
          }`}
        >
          <span className="grid shrink-0 place-items-center text-faint">{tab.icon}</span>
          <span className="truncate">{tab.title}</span>
          {tab.lamp && <Lamp tone={tab.lamp} className="!size-1.5" />}
          {tab.dirty ? (
            <span className="mx-1 size-2 rounded-full bg-soft" />
          ) : (
            <X size={13} className={`shrink-0 text-faint ${tab.active ? "" : "opacity-0"}`} />
          )}
        </span>
      ))}
      <span data-hit="new-tab" className={`relative grid size-7 shrink-0 place-items-center rounded-md ${menu ? "bg-ink/8 text-ink" : "text-faint"}`}>
        <Plus size={16} />
        {menu}
      </span>
      <span className="phone:hidden ml-auto flex shrink-0 items-center gap-3.5 pr-2 pl-1 text-faint">
        <Maximize2 size={14} /> <PanelRightClose size={16} />
      </span>
    </div>
  );
}

/** Every subagent of a conversation: filters, then the batch with how it stands. */
export function SubagentsPane({ agents, only }: { agents: Agent[]; only?: "Completed" }) {
  const count = (status: Agent["status"]) => agents.filter((a) => a.status === status).length;
  const active = agents.length - count("completed");
  const chips: [string, number][] = [
    ["All", agents.length],
    ["Active", active],
    ["Completed", count("completed")],
    ["Needs attention", count("attention")],
  ];
  const pressed = only ?? "All";
  const shown = only ? agents.filter((a) => a.status === "completed") : agents;
  return (
    <>
      <div className="flex shrink-0 flex-wrap gap-1.5 border-b border-line px-3 py-2">
        {chips.map(([label, n]) => (
          <span
            key={label}
            data-hit={`chip-${label.toLowerCase()}`}
            className={`inline-flex h-6.5 items-center gap-1.5 rounded-full border px-2.5 text-xs phone:px-2 ${
              label === pressed ? "border-accent bg-accent-wash font-medium text-accent" : "border-line-strong text-soft"
            }`}
          >
            {label}
            <span className={label === "Needs attention" && n ? "font-semibold text-warn" : label === pressed ? "" : "text-faint"}>{n}</span>
          </span>
        ))}
      </div>
      <p className="flex items-center gap-3 px-3 pt-2 pb-1 text-xs text-faint tabular-nums">
        <span className="font-medium text-soft">{only ? `${shown.length} of ${agents.length}` : agents.length} subagents</span>
        {[active && `${active} running`, count("completed") && `${count("completed")} completed`].filter(Boolean).join(", ")}
        <span className="ml-auto">Started just now</span>
      </p>
      <ul className="divide-y divide-line border-b border-line">
        {shown.map((agent) => (
          <AgentRow key={agent.title} agent={agent} hit={agent.icon} />
        ))}
      </ul>
    </>
  );
}

/** The top of one subagent's own conversation: the way back, what it is and how it stands. */
export const SubagentHead = ({ agent, parent }: { agent: Agent; parent: string }) => (
  <header className="shrink-0 border-b border-line px-4 pt-2 pb-2.5">
    <p className="flex items-center gap-2 text-xs text-faint">
      <span className="flex items-center gap-1 font-medium text-soft">
        <ArrowLeft size={13} /> Subagents
      </span>
      <span className="border-l border-line-strong pl-2">{parent}</span>
    </p>
    <p className="mt-1 flex items-center gap-2.5">
      <b className="min-w-0 flex-1 truncate text-[15px] font-semibold">{agent.title}</b>
      <span className="text-xs text-faint tabular-nums">{agent.elapsed}</span>
      <Status tone={AGENT_STATUS[agent.status].tone} className="!text-xs">
        {AGENT_STATUS[agent.status].text}
      </Status>
    </p>
    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-soft">
      <BrandIcon icon={agent.icon} size={14} /> {agent.provider}
      {agent.branch && (
        <Tag mono>
          <GitBranch size={11} className="shrink-0" /> {agent.branch}
        </Tag>
      )}
    </p>
  </header>
);

/** Over an open file: where it is, then its tools. The change is a way of looking at the file, not a tab of its own. */
export function FileBar({ name, mode, dirty, tree }: { name: string; mode: "source" | "diff"; dirty?: boolean; tree?: boolean }) {
  const tool = (icon: ReactNode, on?: boolean, hit?: string) => (
    <span data-hit={hit} className={`grid size-6.5 place-items-center rounded-md ${on ? "bg-accent-wash text-accent" : "text-soft"}`}>
      {icon}
    </span>
  );
  const rule = <span className="mx-1 h-4 w-px bg-line" />;
  return (
    <>
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-line pr-2 pl-3 text-xs">
        <p className="min-w-0 flex-1 truncate text-faint">
          <span className="phone:hidden">
            <span className="font-medium text-soft">fieldnotes</span> /{" "}
          </span>
          src / <span className="font-medium text-ink">{name}</span>
        </p>
        <span className={dirty ? "text-accent" : "text-faint opacity-60"}>
          <Save size={14} />
        </span>
        <span className="flex items-center">
          {rule}
          {tool(<FileCode size={14} />, mode === "source")}
          {tool(<FileDiff size={14} />, mode === "diff", "mode-diff")}
          {rule}
          {tool(<AtSign size={14} />, false, "reference")}
          <span className="phone:hidden flex items-center">
            {tool(<Link2 size={14} />)}
            {tool(<Copy size={14} />)}
            {rule}
            {tool(<ListTree size={14} />, tree)}
          </span>
        </span>
      </div>
      {mode === "diff" && (
        <p className="flex h-7 shrink-0 items-center border-b border-line bg-inset px-3 text-xs text-soft">
          <span className="flex-1">Compared with the last commit</span>
          <span className="text-ok tabular-nums">+9</span>
          <span className="ml-1.5 text-bad tabular-nums">-0</span>
        </p>
      )}
    </>
  );
}
