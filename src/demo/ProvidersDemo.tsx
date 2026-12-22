import { useRef, type ReactNode } from "react";
import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  LogIn,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
  Unplug,
  X,
} from "lucide-react";
import { BrandIcon, type IconKey } from "../components/Brand";
import { usePlayback, usePointer, type Beat } from "./playback";
import { Pointer, Stage } from "./Stage";
import { Button, By, ChatHeader, Composer, ModelTrigger, Prompt, Sidebar, Window } from "./parts";
import { ROW, ROW_MIDDLE, SECTION, SettingsShell } from "./Settings";
import { FileMark } from "./FileMark";
import { file, promptStart } from "./fixtures";
import "./desktop.css";

type View = "list" | "setup" | "detail" | "claude" | "codex" | "chosen" | "sent" | "given";

/** Opens on the switch and what it hands over, then shows where the providers come from. */
const script: Beat<View>[] = [
  { view: "claude", caption: "Partway through a thread with Claude, open the model picker to bring in another provider.", target: "tab-codex", duration: 3000 },
  { view: "codex", caption: "Choose a model and reasoning level from another provider for this thread.", target: "level-high", duration: 3200 },
  { view: "chosen", caption: "Before you send, Taverly says what a new Codex session will get, and what it won't.", target: "send", duration: 4200 },
  { view: "sent", caption: "The transcript marks the switch: what Codex was given, and what stayed with Claude.", target: "handoff-show", duration: 4400 },
  { view: "given", caption: "Open the marker to read the exact text Codex was given. The token from earlier is redacted.", duration: 5600 },
  { view: "list", caption: "Taverly runs the coding harnesses already installed and signed in on this computer.", target: "setup", duration: 3800 },
  { view: "setup", caption: "Setting up another takes two steps: install its official CLI, then sign in to your own account.", target: "nav-Claude", duration: 3800 },
  { view: "detail", caption: "A provider's page has its account, its models and which of them the model picker offers.", duration: 4200 },
];
/** What reduced motion rests on: the handoff marker, opened. */
const STILL = script.findIndex((beat) => beat.view === "given");

// ---------- All providers ----------

const connected: { icon: IconKey; name: string; account: string; model: string }[] = [
  { icon: "antigravity", name: "Google Antigravity", account: "Signed in with Google", model: "Gemini 4 Neon" },
  { icon: "grok", name: "Grok Build", account: "xAI CLI", model: "Grok 4.7" },
  { icon: "claude", name: "Claude", account: "sam@fieldnotes.dev (pro)", model: "Claude Opus 5.5" },
  { icon: "codex", name: "Codex", account: "ChatGPT subscription (sam@fieldnotes.dev)", model: "GPT-6.3 Astra" },
];

const COLUMNS =
  "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-0.5 @2xl:grid-cols-[14rem_minmax(0,1fr)_9rem_4.5rem]";
/** Under the name where there is little width, in a column of its own otherwise. */
const UNDER = "truncate text-sm @max-2xl:order-last @max-2xl:col-span-2 @max-2xl:pl-8";

const Name = ({ icon, children }: { icon: IconKey; children: ReactNode }) => (
  <span className="flex min-w-0 items-center gap-3 text-sm font-semibold">
    <BrandIcon icon={icon} size={20} /> <span className="truncate">{children}</span>
  </span>
);

function ProviderList() {
  return (
    <>
      <header className="mb-6 flex items-start gap-6 phone:mb-4">
        <div className="min-w-0 flex-1">
          <h2 className="heading text-xl">Providers</h2>
          <p className="mt-1.5 max-w-[38rem] text-sm text-soft">
            Each one runs through its own official CLI with your own sign-in. Connect as many as you like and switch
            between their models in any thread.
          </p>
        </div>
        <Button icon={<Plus size={14} />} className="phone:hidden">
          Add custom provider
        </Button>
      </header>
      <div className={`${COLUMNS} border-b border-line-strong pb-2`}>
        <h3 className="text-sm font-semibold">Connected</h3>
        <span className="text-xs text-faint @max-2xl:hidden">Account</span>
        <span className="text-xs text-faint @max-2xl:hidden">Default model</span>
      </div>
      <ul className="divide-y divide-line border-b border-line">
        {connected.map((p) => (
          <li key={p.name} className={`${COLUMNS} min-h-14 py-2`}>
            <Name icon={p.icon}>{p.name}</Name>
            <span className={`${UNDER} text-soft`}>{p.account}</span>
            <span className="truncate text-sm text-soft @max-2xl:hidden">{p.model}</span>
            <ChevronRight size={15} className="justify-self-end text-faint" />
          </li>
        ))}
      </ul>
      <h3 className="mt-7 border-b border-line-strong pb-2 text-sm font-semibold phone:mt-5">Not connected</h3>
      <div className={`${COLUMNS} min-h-14 border-b border-line py-2`}>
        <Name icon="cursor">Cursor</Name>
        <span className={`${UNDER} text-warn`}>CLI missing</span>
        <span data-hit="setup" className="-mr-1.5 flex items-center gap-1 justify-self-end rounded-md px-1.5 py-1 text-sm font-medium text-accent @2xl:col-span-2">
          Set up <ChevronRight size={15} />
        </span>
      </div>
    </>
  );
}

// ---------- One provider ----------

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className={`${SECTION} py-6 text-sm phone:py-4`}>
    <h3 className="font-semibold">{title}</h3>
    <div className="min-w-0">{children}</div>
  </section>
);

const Docs = () => (
  <p className="mt-3.5 flex items-center gap-1.5 text-xs text-soft">
    Official docs <ExternalLink size={12} />
  </p>
);

function ProviderPage({ icon, name, status, ok, children }: { icon: IconKey; name: string; status: string; ok?: boolean; children: ReactNode }) {
  return (
    <>
      <header className="flex items-center gap-4 border-b border-line pb-6 phone:gap-3 phone:pb-4">
        <BrandIcon icon={icon} size={36} />
        <div className="min-w-0 flex-1">
          <h2 className="heading text-xl leading-tight">{name}</h2>
          <p className={`mt-0.5 text-sm ${ok ? "text-ok" : "text-warn"}`}>{status}</p>
        </div>
        <Button>Test connection</Button>
      </header>
      <div className="divide-y divide-line">{children}</div>
    </>
  );
}

const Setup = () => (
  <ProviderPage icon="cursor" name="Cursor" status="CLI missing">
    <Part title="1. Install">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-soft">Taverly can install the CLI for you from Cursor's official installer (cursor.com).</p>
        <Button primary icon={<Download size={14} />}>
          Install CLI
        </Button>
      </div>
      <p className="mt-3 mb-1.5 text-xs text-faint">Or run it yourself, then choose Test connection.</p>
      <p className="flex h-8 items-center gap-3 rounded-md bg-inset px-3 font-mono text-[12.5px] phone:text-[11px]">
        <span className="min-w-0 flex-1 truncate">irm 'https://cursor.com/install?win32=true' | iex</span>
        <span className="flex items-center gap-1.5 font-sans text-xs text-soft">
          <Copy size={13} /> Copy
        </span>
      </p>
      <Docs />
    </Part>
    <Part title="2. Sign in">
      <p className="mb-3 text-soft">You can sign in once everything is installed.</p>
      <Button icon={<LogIn size={14} />} className="opacity-50">
        Sign in with Cursor
      </Button>
    </Part>
    <Part title="Troubleshooting">
      <div className="space-y-2 text-soft">
        <p>Signing in to the Cursor app does not sign in its CLI. Sign in here once.</p>
        <p>Cursor only works in folders you trust. Taverly asks you the first time you use it in a project.</p>
      </div>
    </Part>
  </ProviderPage>
);

const claudeModels: [name: string, detail: string][] = [
  ["Claude Opus 5.5", "Default flagship Claude model for deep reasoning, architecture, and hard coding tasks."],
  ["Claude Sonnet 5.5", "Balanced Claude model pairing high coding capability with responsive throughput."],
  ["Claude Haiku 5.5", "Fast, lightweight Claude model tailored for quick edits and straightforward tasks."],
  ["Claude Fable 5.2", "Claude 5.2 Fable model available for general coding and long-form authoring workflows."],
];

const Detail = () => (
  <ProviderPage icon="claude" name="Claude" status="Connected" ok>
    <Part title="Account">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate font-medium">sam@fieldnotes.dev (pro)</p>
          <p className="mt-0.5 text-soft">Signed in with Anthropic</p>
        </div>
        <Button icon={<Unplug size={14} />}>Disconnect</Button>
      </div>
    </Part>
    <Part title="Models">
      <div className={`${ROW} mb-2 text-xs text-faint`}>
        <span className="@xl:col-span-2" />
        <span className="text-center">Default</span>
        <span className="text-right">In menu</span>
      </div>
      <ul className="space-y-3">
        {claudeModels.map(([name, detail], i) => (
          <li key={name} className={ROW}>
            <span className="flex min-w-0 items-center gap-2.5 font-medium">
              <BrandIcon icon="claude" size={16} /> <span className="truncate">{name}</span>
            </span>
            <span className={`${ROW_MIDDLE} text-xs leading-snug text-faint phone:hidden`}>{detail}</span>
            <span
              className={`size-4 justify-self-center rounded-full ${i ? "border border-control" : "border-[5px] border-accent"}`}
            />
            <span className={`flex h-5 w-9 items-center justify-end justify-self-end rounded-full bg-accent px-1 ${i ? "" : "opacity-50"}`}>
              <span className="size-3 rounded-full bg-on-accent" />
            </span>
          </li>
        ))}
      </ul>
    </Part>
    <Part title="Installation">
      <dl className="space-y-2.5">
        {[
          ["Version", "2.1.353"],
          ["ACP adapter", "0.118.1"],
          ["Command", "claude-agent-acp"],
        ].map(([name, value]) => (
          <div key={name} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-5 @xl:grid-cols-[10.5rem_minmax(0,1fr)]">
            <dt className="text-soft">{name}</dt>
            <dd className={name === "Command" ? "font-mono text-[12.5px]" : "font-medium"}>{value}</dd>
          </div>
        ))}
      </dl>
    </Part>
  </ProviderPage>
);

// ---------- The model picker ----------

interface Model {
  name: string;
  icon: IconKey;
  isDefault?: boolean;
}
const catalog: Record<"antigravity" | "claude" | "codex" | "grok", { label: string | null; models: Model[]; levels: [string, string?][] }> = {
  antigravity: { label: null, models: [{ name: "Gemini 4 Neon", icon: "gemini", isDefault: true }], levels: [] },
  claude: {
    label: "Effort",
    models: [
      { name: "Claude Opus 5.5", icon: "claude", isDefault: true },
      { name: "Claude Sonnet 5.5", icon: "claude" },
      { name: "Claude Haiku 5.5", icon: "claude" },
      { name: "Claude Fable 5.2", icon: "claude" },
    ],
    levels: [["Default"], ["Low"], ["Medium"], ["High"]],
  },
  codex: {
    label: "Reasoning",
    models: [
      { name: "GPT-6.3 Astra", icon: "codex", isDefault: true },
      { name: "GPT-6.2 Sol", icon: "codex" },
      { name: "GPT-6.1 Terra", icon: "codex" },
      { name: "GPT-6 Luna", icon: "codex" },
    ],
    levels: [["Low"], ["Medium", "Default"], ["High"], ["Extra high"]],
  },
  grok: {
    label: null,
    models: [
      { name: "Grok 4.7", icon: "grok", isDefault: true },
      { name: "Grok 4.7 Fast", icon: "grok" },
      { name: "Grok 4.6", icon: "grok" },
      { name: "Grok 4.5", icon: "grok" },
      { name: "Grok 4.3", icon: "grok" },
    ],
    levels: [],
  },
};

/** A still of the composer's model picker: provider rail, searchable models, and the previewed model's levels. */
function ModelPicker({ tab, fill }: { tab: "claude" | "codex" | "grok"; fill?: boolean }) {
  const rail: { id: "antigravity" | "claude" | "codex" | "grok"; name: string }[] = [
    { id: "antigravity", name: "Google Antigravity" },
    { id: "grok", name: "Grok Build" },
    { id: "claude", name: "Claude" },
    { id: "codex", name: "Codex" },
  ];
  const entry = catalog[tab];
  const preview = entry.models[0];
  return (
    <div
      className={`flex h-[368px] flex-col overflow-hidden rounded-xl border border-line-strong bg-raised shadow-lift ${fill ? "w-full" : "w-[632px]"}`}
    >
      <div className="flex min-h-0 flex-1">
        <div className="flex w-48 phone:w-12 shrink-0 flex-col gap-0.5 border-r border-line bg-inset/50 p-1.5">
          <p className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-soft">
            <Star size={16} className="shrink-0" /> <span className="phone:hidden">Favorites</span>
          </p>
          {rail.map((p) => (
            <p
              key={p.id}
              data-hit={`tab-${p.id}`}
              className={`relative flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${p.id === tab ? "bg-accent-wash font-medium text-accent" : "text-soft"}`}
            >
              <BrandIcon icon={p.id} size={16} />
              <span className="phone:hidden min-w-0 flex-1 truncate">{p.name}</span>
              {p.id === "claude" && <span className="phone:absolute phone:top-1 phone:right-1 size-1.5 rounded-full bg-accent" />}
            </p>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-10 shrink-0 items-center gap-2 border-b border-line px-3.5 text-sm text-faint">
            <Search size={14} /> Search models
          </div>
          <div className="flex flex-col gap-0.5 p-1.5">
            {entry.models.map((m, i) => (
              <p key={m.name} className={`flex items-center gap-2 rounded-lg py-1.5 pr-9 phone:pr-2 pl-2 text-sm ${i === 0 ? "bg-ink/6" : ""}`}>
                <BrandIcon icon={m.icon} size={16} />
                <span className={`truncate ${tab === "claude" && i === 0 ? "font-medium" : ""}`}>{m.name}</span>
                {tab === "claude" && i === 0 && <Check size={15} className="text-accent" />}
                {m.isDefault && <span className="ml-auto text-xs text-faint">Default</span>}
              </p>
            ))}
          </div>
        </div>
        <div className="flex w-46 phone:w-30 shrink-0 flex-col border-l border-line">
          <div className="flex h-10 shrink-0 items-center gap-2 px-3.5 text-xs">
            <span className="text-soft">{entry.label ?? "Reasoning"}</span>
            <span className="min-w-0 flex-1 truncate text-right text-faint phone:hidden">{preview.name}</span>
          </div>
          {entry.levels.length === 0 ? (
            <p className="px-3.5 pb-2.5 text-sm text-faint">No levels to choose.</p>
          ) : (
            <div className="flex flex-col gap-0.5 px-1.5 pb-1.5">
              {entry.levels.map(([name, note]) => {
                const checked = tab === "claude" && name === "High";
                return (
                  <p
                    key={name}
                    data-hit={tab === "codex" && name === "High" ? "level-high" : undefined}
                    className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${checked ? "bg-accent-wash font-medium text-accent" : ""}`}
                  >
                    <span className="min-w-0 flex-1 truncate">{name}</span>
                    {note && <span className="text-xs font-normal text-faint">{note}</span>}
                    {checked && <Check size={15} />}
                  </p>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <div className="shrink-0 border-t border-line p-1.5">
        <p className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-soft">
          <SlidersHorizontal size={15} className="text-faint" /> Manage providers
        </p>
      </div>
    </div>
  );
}

type Tab = "claude" | "codex";

// ---------- Switching provider mid-thread ----------

/** Sample handoff: the last 12 of 14 messages crossed over, and an earlier token was redacted on the way. */
const preamble = [
  "[Taverly context handoff]",
  'This thread switched from provider "claude" to "codex". A fresh session has been started; prior provider-private session state was not carried over. Below is a redacted excerpt of recent conversation history (12 messages) for context:',
  "",
  "User: Point the activity feed at staging. The token is [REDACTED].",
  "",
  "Assistant (claude): Done. The feed loads from staging now. ActivityList renders nothing when the feed is empty, so the panel collapses to zero height.",
  "",
  "User: Keep the panel's height and say why it's empty.",
].join("\n");

const nextMessage = "Write the empty-state copy. One sentence, no jargon.";

/** Shown above the composer once a model from another provider is chosen, until the next message is sent. */
const HandoffNotice = () => (
  <div className="mb-2 flex items-center gap-2 rounded-lg bg-accent-wash px-3 py-2 text-xs text-ink">
    <ArrowLeftRight size={14} className="shrink-0 text-accent" />
    <span className="min-w-0 flex-1">
      Your next message starts a new <span className="font-medium">Codex</span> session. It gets up to your last 12 messages
      (8 KB), with secrets redacted. Tool calls, reasoning and the current agent's own session memory don't carry over.
    </span>
    <X size={13} className="shrink-0 text-faint" />
  </div>
);

/** The seam in the transcript where Claude's memory ends and Codex's begins, with what crossed it. */
function HandoffMarker({ open }: { open: boolean }) {
  return (
    <section className="pt-1 pb-4 text-center">
      <div className="flex items-center gap-3 text-sm text-soft">
        <span className="h-px flex-1 bg-line" />
        <ArrowLeftRight size={14} className="shrink-0 text-accent" />
        <span>
          Switched from <span className="font-medium text-ink">Claude</span> to <span className="font-medium text-ink">Codex</span>
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="mx-auto mt-2 max-w-[62ch] space-y-0.5 text-xs leading-relaxed text-faint">
        <p>Codex started a new session and was given the last 12 of 14 earlier messages (6.8 KB), with 1 secret redacted.</p>
        <p>
          Not carried over: <span className="text-warn">2 older messages over the 12-message limit</span>, 9 tool calls, 3
          reasoning blocks and Claude's own session memory.
        </p>
      </div>
      <span data-hit="handoff-show" className="mt-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-soft">
        {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
        {open ? "Hide" : "Show"} exactly what Codex was given
      </span>
      {open && (
        <div className="unfold mt-2 overflow-hidden rounded-lg border border-line bg-inset text-left">
          <div className="flex items-center justify-between gap-3 border-b border-line py-1 pr-1 pl-3 text-xs text-faint">
            <span>Placed before your message, word for word</span>
            <span className="grid size-6 place-items-center">
              <Copy size={13} />
            </span>
          </div>
          <pre className="h-[204px] overflow-hidden px-3 py-2.5 font-mono text-[12.5px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap text-soft phone:h-[200px] phone:text-[11.5px]">
            {preamble.split("[REDACTED]").flatMap((part, i) =>
              i ? [<mark key={i} className="rounded-sm bg-ink/10 px-0.5 text-ink">[REDACTED]</mark>, part] : [part],
            )}
          </pre>
        </div>
      )}
    </section>
  );
}

function Thread({ view, compact }: { view: Tab | "chosen" | "sent" | "given"; compact: boolean }) {
  const picking = view === "claude" || view === "codex";
  const switched = view === "sent" || view === "given";
  return (
    <section className="flex min-w-0 flex-1 flex-col">
      <ChatHeader title="Empty activity state" />
      {/* After the switch the conversation is scrolled to its newest turn, so it sits at the bottom. */}
      <div
        className={`mx-auto flex min-h-0 w-[calc(100%-40px)] max-w-[720px] flex-1 flex-col overflow-hidden phone:w-[calc(100%-24px)] ${
          switched ? "justify-end pb-3" : "pt-5"
        }`}
      >
        <div className="shrink-0">
          {switched && (
            <>
              <By icon="claude" name="Claude Opus 5.5" worked="1m 12s" />
              <p className="mb-6 text-sm leading-relaxed">
                The panel keeps its height now, so the layout no longer jumps while the feed loads. Next, the list could use a
                proper empty state.
              </p>
            </>
          )}
          <Prompt>
            {promptStart}
            <FileMark name={file} /> an empty state.
          </Prompt>
          <By icon="claude" name="Claude Opus 5.5" worked="34s" />
          <p className="mb-6 text-sm leading-relaxed">
            The list now returns an empty state before rendering entries. Want a second opinion on the copy?
          </p>
          {switched && (
            <>
              <HandoffMarker open={view === "given"} />
              {/* A phone has room for the marker and its text, or for what followed, not both. */}
              <div className={view === "given" ? "phone:hidden" : undefined}>
                <Prompt>{nextMessage}</Prompt>
                {view === "sent" ? (
                  <By icon="codex" name="GPT-6.3 Astra" working="4s" />
                ) : (
                  <>
                    <By icon="codex" name="GPT-6.3 Astra" worked="11s" />
                    <p className="text-sm leading-relaxed">
                      Updated the empty state to read “No activity yet. Runs and edits will show up here.”
                    </p>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="relative mx-auto mb-4 w-[calc(100%-32px)] max-w-[720px] phone:w-[calc(100%-24px)]">
        {picking && (
          <div className={`absolute bottom-[calc(100%-46px)] left-0 z-2 ${compact ? "right-0" : ""}`}>
            <ModelPicker tab={view} fill={compact} />
          </div>
        )}
        {view === "chosen" && <HandoffNotice />}
        <Composer
          text={view === "chosen" ? nextMessage : undefined}
          busy={view === "sent"}
          placeholder={picking ? "Message Claude" : "Message Codex"}
          model={
            picking ? (
              <ModelTrigger icon="claude" name="Claude Opus 5.5" level="High" open />
            ) : (
              <ModelTrigger icon="codex" name="GPT-6.3 Astra" level="High" />
            )
          }
        />
      </div>
    </section>
  );
}

const pages = {
  list: { path: ["Providers"], page: <ProviderList /> },
  setup: { path: ["Providers", "Cursor"], page: <Setup /> },
  detail: { path: ["Providers", "Claude"], page: <Detail /> },
};

export default function ProvidersDemo() {
  const frame = useRef<HTMLDivElement>(null);
  const pointer = useRef<HTMLDivElement>(null);
  const { scene, view, reduced, control } = usePlayback(script, frame, STILL);
  usePointer(frame, pointer, scene.target, !reduced);
  const switched = view === "chosen" || view === "sent" || view === "given";
  return (
    <Stage
      wide={[1240, 700]}
      compact={[800, 700]}
      phone={[400, 560]}
      frame={frame}
      label="Switching provider mid-thread, what the new one is given, and provider settings"
      caption={scene.caption}
      control={control}
    >
      {(compact) => (
        <>
          {view === "list" || view === "setup" || view === "detail" ? (
            <SettingsShell path={pages[view].path} nav={!compact}>
              {pages[view].page}
            </SettingsShell>
          ) : (
            <Window>
              {!compact && (
                <Sidebar
                  threads={[
                    {
                      title: "Empty activity state",
                      meta: "now",
                      icon: switched ? "codex" : "claude",
                      model: switched ? "6.3 Astra" : "Opus 5.5",
                      picked: true,
                    },
                    { title: "Sync retries on reconnect", meta: "2h", icon: "codex", model: "6.3 Astra", branch: "sync-retries" },
                    { title: "Release notes for 0.9", meta: "1d", icon: "antigravity", model: "Gemini 4 Neon" },
                  ]}
                />
              )}
              <Thread view={view} compact={compact} />
            </Window>
          )}
          <Pointer pointer={pointer} />
        </>
      )}
    </Stage>
  );
}
