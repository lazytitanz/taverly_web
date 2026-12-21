import { useRef, type ReactNode } from "react";
import {
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  CircleStop,
  Eraser,
  ExternalLink,
  EyeOff,
  FileDiff,
  FolderTree,
  GitFork,
  GitPullRequest,
  Globe,
  Link2,
  ListFilter,
  LocateFixed,
  MessagesSquare,
  Monitor,
  MonitorSmartphone,
  Plus,
  RotateCw,
  Search,
  Smartphone,
  Tablet,
  Terminal,
  X,
} from "lucide-react";
import { BrandIcon } from "../components/Brand";
import { usePlayback, usePointer, useTyped, type Beat } from "./playback";
import { Pointer, Stage } from "./Stage";
import {
  By,
  ChatHeader,
  Composer,
  DelegationCard,
  FileBar,
  Prompt,
  SubagentHead,
  SubagentsPane,
  TabBar,
  Tail,
  ToolRow,
  Window,
  type Agent,
  type WorkTab,
} from "./parts";
import { FileMark, FileTypeIcon } from "./FileMark";
import { codex, DiffView, diffLines, file, grok, SourceView, sourceAfter, testFile, testLines } from "./fixtures";
import "./desktop.css";

export type WorkspaceTopic = "agents" | "files" | "preview" | "terminal";

const title = "Empty activity state";

const scripts: Record<WorkspaceTopic, Beat[]> = {
  agents: [
    { view: "overview", caption: "Three subagents from three providers work at once, each in its own worktree.", target: "codex", duration: 3200 },
    { view: "inspect", caption: "Open any subagent to read its conversation and tool calls as it works.", target: "tab-subagents", duration: 3400 },
    { view: "attention", caption: "Codex finished. Grok Build is waiting for an approval, so it stands out.", target: "chip-completed", duration: 3200 },
    { view: "filter", caption: "Filter the overview to see only completed work.", duration: 2800 },
  ],
  files: [
    { view: "open", caption: "Open any file in the project and read it beside the conversation.", target: "mode-diff", duration: 3000 },
    { view: "changes", caption: "Switch the same tab to a diff to see what changed since the last commit.", target: "tree-test", duration: 3600 },
    { view: "test", caption: "Open the regression test in a second tab.", target: "edit-line", duration: 2400 },
    { view: "edit", caption: "Edit it in place. Unsaved changes are marked on the tab.", target: "reference", duration: 3600 },
    { view: "reference", caption: "The @ button puts the open file in your next message.", duration: 3400 },
  ],
  preview: [
    { view: "link", caption: "Claude reports the running dev server.", target: "url", duration: 2600 },
    { view: "desktop", caption: "The project opens in the integrated browser, beside the thread.", target: "device-mobile", duration: 3200 },
    { view: "mobile", caption: "Check the same page at phone width without leaving Taverly.", target: "device-tablet", duration: 3000 },
    { view: "tablet", caption: "Or at tablet width. The address bar and page tabs stay with the workspace.", duration: 3000 },
  ],
  terminal: [
    { view: "menu", caption: "Open a terminal from the new tab menu, in PowerShell or Command Prompt.", target: "shell", duration: 3400 },
    { view: "prompt", caption: "It starts in the project's folder and runs on this computer as you.", duration: 3000 },
    { view: "run", caption: "Run the tests yourself, beside the conversation about them.", duration: 3000 },
    { view: "passed", caption: "The terminal is yours alone. Agents can't see it or type into it.", duration: 4200 },
  ],
};
/** The beat shown at rest when motion is reduced. */
const stills: Record<WorkspaceTopic, number> = { agents: 2, files: 1, preview: 1, terminal: 3 };

// ---------- Subagents ----------

const changelog = (over: Partial<Agent> = {}): Agent => ({
  icon: "antigravity",
  provider: "Google Antigravity, Gemini 4 Neon",
  title: "Note the change in the changelog",
  status: "completed",
  elapsed: "14s",
  branch: "taverly/changelog",
  ...over,
});

const early = (view: string) => view === "overview" || view === "inspect";

function agentsFor(view: string): Agent[] {
  if (early(view)) return [codex({ elapsed: "18s" }), grok({ elapsed: "18s" }), changelog()];
  return [codex({ status: "completed", elapsed: "34s" }), grok({ status: "attention", elapsed: "47s" }), changelog()];
}

function Subagents({ view }: { view: string }) {
  const agents = agentsFor(view);
  const inspect = view === "inspect";
  const tabs: WorkTab[] = [
    { title: "Subagents", icon: <GitFork size={14} />, active: !inspect, hit: "tab-subagents", lamp: early(view) ? "live" : "warn" },
    { title: agents[0].title, icon: <BrandIcon icon="codex" size={14} />, active: inspect },
  ];
  return (
    <>
      <TabBar tabs={view === "overview" ? tabs.slice(0, 1) : tabs} pad />
      {inspect ? (
        <>
          <SubagentHead agent={agents[0]} parent={title} />
          <div className="min-h-0 flex-1 overflow-hidden px-6 pt-5 phone:px-4 phone:pt-4">
            <Prompt>Render an empty state in ActivityList when there are no entries.</Prompt>
            <By icon="codex" name="GPT-6.3 Astra" working="18s" />
            <p className="text-sm leading-relaxed">
              The list maps entries straight into rows. I'll return the shared EmptyState component before that, so the
              copy stays consistent with the other empty screens.
            </p>
            <div className="mt-2">
              <ToolRow>Read src/{file}</ToolRow>
              <ToolRow>Search for EmptyState in src</ToolRow>
              <ToolRow note="+9">Edit src/{file}</ToolRow>
              <ToolRow done={false}>Run npm run typecheck</ToolRow>
            </div>
          </div>
        </>
      ) : (
        <SubagentsPane agents={agents} only={view === "filter" ? "Completed" : undefined} />
      )}
    </>
  );
}

// ---------- Files ----------

const added = "  expect(screen.getByText(/appear here/)).toBeVisible();";

const onTest = (view: string) => view === "test" || view === "edit" || view === "reference";

function Tree({ view }: { view: string }) {
  const row = (name: string, depth: number, opts: { folder?: boolean; open?: boolean; picked?: boolean; mark?: "M" | "A"; hit?: string } = {}) => (
    <p
      key={name}
      data-hit={opts.hit}
      className={`flex h-7 items-center gap-1.5 rounded-md pr-2 text-[13px] ${opts.picked ? "bg-accent-wash text-ink" : "text-soft"}`}
      style={{ paddingLeft: 8 + depth * 14 }}
    >
      {opts.folder ? (
        opts.open ? <ChevronDown size={13} className="text-faint" /> : <ChevronRight size={13} className="text-faint" />
      ) : (
        <span className="w-[13px]" />
      )}
      <FileTypeIcon name={name} folder={opts.folder} />
      <span className="min-w-0 flex-1 truncate">{name}</span>
      {opts.mark && <span className={`font-mono text-xs ${opts.mark === "A" ? "text-ok" : "text-warn"}`}>{opts.mark}</span>}
    </p>
  );
  return (
    <aside className="flex w-[224px] shrink-0 flex-col border-l border-line bg-inset phone:hidden">
      <p className="flex h-9 shrink-0 items-center gap-3 border-b border-line px-3 text-soft">
        {[Search, LocateFixed, ChevronsDownUp, RotateCw, EyeOff, ListFilter].map((Icon, i) => (
          <Icon key={i} size={14} />
        ))}
        <X size={15} className="ml-auto" />
      </p>
      <div className="min-h-0 flex-1 p-1">
        {row("public", 0, { folder: true })}
        {row("src", 0, { folder: true, open: true })}
        {row("components", 1, { folder: true })}
        {row(file, 1, { picked: !onTest(view), mark: "M" })}
        {row(testFile, 1, { picked: onTest(view), mark: "A", hit: "tree-test" })}
        {row("EmptyState.tsx", 1)}
        {row("Entries.tsx", 1)}
        {row("main.tsx", 1)}
        {row("package.json", 0)}
        {row("vite.config.ts", 0)}
      </div>
      <p className="shrink-0 border-t border-line px-3 py-1 text-xs text-faint">
        <span className="font-mono text-soft">main</span>, 2 changed
      </p>
    </aside>
  );
}

function Files({ view, typed }: { view: string; typed: string }) {
  const test = onTest(view);
  const dirty = view === "edit" || view === "reference";
  const tabs: WorkTab[] = [{ title: file, icon: <FileTypeIcon name={file} />, active: !test }];
  if (test) tabs.push({ title: testFile, icon: <FileTypeIcon name={testFile} />, active: true, dirty });
  const lines = dirty ? [...testLines.slice(0, 6), view === "edit" ? typed : added, testLines[6]] : testLines;
  return (
    <>
      <TabBar tabs={tabs} pad />
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <FileBar name={test ? testFile : file} mode={view === "changes" ? "diff" : "source"} dirty={dirty} tree />
          {view === "changes" ? (
            <DiffView lines={diffLines} />
          ) : view === "open" ? (
            <SourceView lines={sourceAfter} />
          ) : (
            <div className="relative flex min-h-0 flex-1">
              <SourceView lines={lines} typing={view === "edit" ? 6 : undefined} highlight={dirty ? 6 : undefined} />
              <span data-hit="edit-line" className="absolute top-[112px] left-12 h-5 w-40" />
            </div>
          )}
        </div>
        <Tree view={view} />
      </div>
    </>
  );
}

// ---------- Terminal ----------

const entries: [label: string, Icon: typeof Globe, unavailable?: string][] = [
  ["Browser", Globe],
  ["Terminal", Terminal],
  ["Files", FolderTree],
  ["Diff", FileDiff],
  ["Pull request", GitPullRequest],
  ["Linked items", Link2, "Linked items are not available yet"],
  ["Device", MonitorSmartphone],
  ["Subagents", GitFork],
  ["Side chat", MessagesSquare, "Side chat is not available yet"],
];

const menuBox = "rounded-lg border border-line-strong bg-raised p-1 text-left text-sm font-normal text-ink shadow-lift";

/** The new tab menu, with Terminal's list of shells open beside it. */
const NewTabMenu = () => (
  <span className={`absolute top-full left-0 z-20 mt-1 block w-64 phone:-left-12 ${menuBox}`}>
    {entries.map(([label, Icon, unavailable]) => (
      <span
        key={label}
        className={`relative flex items-start gap-2.5 rounded-md px-2 py-1.5 ${label === "Terminal" ? "bg-inset" : ""} ${unavailable ? "text-faint" : ""}`}
      >
        <Icon size={15} className={`mt-[3px] shrink-0 ${unavailable ? "opacity-60" : "text-soft"}`} />
        <span className="min-w-0 flex-1">
          {label}
          {unavailable && <span className="block text-xs leading-snug">{unavailable}</span>}
        </span>
        {label === "Terminal" && (
          <>
            <ChevronRight size={14} className="mt-[3px]" />
            <span className={`absolute -top-1 left-[calc(100%+6px)] block w-56 phone:top-full phone:right-1 phone:left-auto phone:z-1 ${menuBox}`}>
              <span data-hit="shell" className="flex items-center gap-2 rounded-md bg-inset px-2 py-1.5">
                <span className="flex-1">Windows PowerShell</span>
                <span className="text-xs text-faint">Default</span>
              </span>
              <span className="block px-2 py-1.5">Command Prompt</span>
              <span className="mt-1 block border-t border-line px-2 pt-1.5 pb-1 text-xs leading-snug text-faint">
                Runs on this computer as you, without a sandbox.
              </span>
            </span>
          </>
        )}
      </span>
    ))}
  </span>
);

const folder = "C:\\code\\fieldnotes";
const testCommand = "npm test -- activity";

function Shell({ view, typed }: { view: string; typed: string }) {
  if (view === "menu")
    return (
      <>
        <TabBar tabs={[{ title: file, icon: <FileTypeIcon name={file} />, active: true }]} pad menu={<NewTabMenu />} />
        <FileBar name={file} mode="source" />
        <SourceView lines={sourceAfter} />
      </>
    );
  const passed = view === "passed";
  const prompt = <span>PS {folder}&gt; </span>;
  return (
    <>
      <TabBar
        tabs={[
          { title: file, icon: <FileTypeIcon name={file} /> },
          { title: "Windows PowerShell", icon: <Terminal size={14} />, active: true },
        ]}
        pad
      />
      <p className="flex h-9 shrink-0 items-center gap-3 border-b border-line px-3 text-soft">
        <span className="min-w-0 flex-1 truncate font-mono text-xs">{folder}</span>
        <span className="text-xs text-faint">Not sandboxed</span>
        <Plus size={15} /> <Search size={14} /> <Eraser size={14} /> <CircleStop size={14} />
      </p>
      <pre className="min-h-0 flex-1 overflow-hidden py-2 pl-3 font-mono text-[13px] leading-[1.55] whitespace-pre-wrap">
        {prompt}
        {view === "prompt" ? null : <span className="text-warn">npm</span>}
        {view === "run" ? typed.slice(3) : passed ? testCommand.slice(3) : null}
        {!passed && <span className="caret" />}
        {passed && (
          <>
            {"\n\n"}
            <span className="text-faint">{"> fieldnotes@0.9.0 test\n> vitest run activity\n\n"}</span>
            {" "}
            <span className="text-ok">✓</span> src/{testFile} <span className="text-faint">(1 test)</span> <span className="text-ok">38ms</span>
            {"\n\n"}
            <span className="text-faint">{" Test Files  "}</span>
            <b className="font-semibold text-ok">1 passed</b> <span className="text-faint">(1)</span>
            {"\n"}
            <span className="text-faint">{"      Tests  "}</span>
            <b className="font-semibold text-ok">1 passed</b> <span className="text-faint">(1)</span>
            {"\n"}
            <span className="text-faint">{"   Duration  "}</span>1.12s{"\n\n"}
            {prompt}
            <span className="caret" />
          </>
        )}
      </pre>
    </>
  );
}

// ---------- Browser ----------

function SamplePage({ narrow }: { narrow: boolean }) {
  return (
    <div className="flex h-full bg-[#fbfaf7] text-[#23211c]">
      {!narrow && (
        <aside className="phone:hidden w-[170px] shrink-0 border-r border-[#e7e3da] p-4 text-[13px]">
          <p className="mb-5 font-serif text-lg">Fieldnotes</p>
          {["Today", "Activity", "Collections", "Settings"].map((item) => (
            <p key={item} className={`rounded px-2 py-1.5 ${item === "Activity" ? "bg-[#efe9dc] font-medium" : "text-[#6b665c]"}`}>
              {item}
            </p>
          ))}
        </aside>
      )}
      <div className="min-w-0 flex-1 p-6">
        {narrow && <p className="mb-4 font-serif text-base">Fieldnotes</p>}
        <h3 className={`font-serif ${narrow ? "text-2xl" : "text-[30px]"}`}>Activity</h3>
        <hr className="my-4 border-[#e7e3da]" />
        <div className="mt-8 rounded-lg border border-dashed border-[#d8d2c4] px-5 py-8 text-center">
          <p className="font-medium">No activity yet</p>
          <p className="mt-1 text-sm text-[#6b665c]">New entries will appear here.</p>
        </div>
      </div>
    </div>
  );
}

function Browser({ view }: { view: string }) {
  const device = view === "mobile" ? "mobile" : view === "tablet" ? "tablet" : "desktop";
  const devices: [string, ReactNode, string][] = [
    ["desktop", <Monitor size={14} />, "Desktop"],
    ["tablet", <Tablet size={14} />, "Tablet"],
    ["mobile", <Smartphone size={14} />, "Mobile"],
  ];
  const width = device === "mobile" ? 300 : device === "tablet" ? 480 : undefined;
  return (
    <>
      <TabBar tabs={[{ title: "Browser", icon: <Globe size={14} />, active: true }]} pad />
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-line px-2">
        <span className="flex h-7 max-w-44 items-center gap-1.5 rounded-md bg-selected px-2 text-xs shadow-[0_0_0_1px_var(--line-strong)]">
          <Globe size={12} className="text-faint" /> Fieldnotes <X size={12} className="text-faint" />
        </span>
        <Plus size={14} className="mx-1 text-faint" />
      </div>
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-line px-3">
        <RotateCw size={14} className="text-soft" />
        <span className="flex h-7 min-w-0 flex-1 items-center rounded-md border border-line-strong bg-inset px-2.5 font-mono text-xs text-soft">
          localhost:5173/activity
        </span>
        <span className="flex rounded-md border border-line-strong p-0.5">
          {devices.map(([id, icon, label]) => (
            <span
              key={id}
              data-hit={`device-${id}`}
              className={`flex h-6 items-center gap-1 rounded px-2 text-xs ${device === id ? "bg-ink/10 font-medium text-ink" : "text-soft"}`}
            >
              {icon} <span className="phone:hidden">{label}</span>
            </span>
          ))}
        </span>
        <ExternalLink size={14} className="text-soft" />
      </div>
      <div className={`min-h-0 flex-1 ${width ? "flex justify-center bg-inset py-4" : ""}`}>
        <div
          className={`h-full overflow-hidden ${width ? "rounded-[14px] border border-line-strong shadow-lift" : ""}`}
          style={{ width: width ?? "100%", maxWidth: device === "mobile" ? "58%" : device === "tablet" ? "86%" : undefined }}
        >
          <SamplePage narrow={device === "mobile"} />
        </div>
      </div>
    </>
  );
}

// ---------- Conversation beside the workspace ----------

function Thread({ topic, view, full }: { topic: WorkspaceTopic; view: string; full: boolean }) {
  return (
    <section className={`flex flex-col ${full ? "min-w-0 flex-1" : "w-[430px] shrink-0"}`}>
      <ChatHeader title={title} beside={!full} subagents={topic === "agents" ? { count: 3, live: early(view) } : undefined} />
      <div className={`min-h-0 flex-1 overflow-hidden px-5 pt-5 ${full ? "mx-auto w-full max-w-[720px]" : ""}`}>
        {topic === "agents" ? (
          <>
            <Prompt>Ship the empty activity state: component, test and changelog.</Prompt>
            <By icon="claude" name="Claude Opus 5.5" working={early(view) ? "22s" : "51s"} />
            <p className="text-sm leading-relaxed">Three independent pieces, so I'm handing each to a different harness.</p>
            <DelegationCard agents={agentsFor(view)} />
            <Tail>Waiting for subagents</Tail>
          </>
        ) : topic === "files" ? (
          <>
            <Prompt>Show me what changed.</Prompt>
            <By icon="claude" name="Claude Opus 5.5" worked="6s" />
            <p className="text-sm leading-relaxed">Two files changed. The component returns an empty state, and a new test covers it.</p>
            <div className="mt-3 space-y-1.5">
              {[
                [file, "+9"],
                [testFile, "+7"],
              ].map(([name, n]) => (
                <p key={name} className="flex w-fit items-center gap-2 rounded-lg border border-line px-2.5 py-1.5 text-[13px]">
                  <FileTypeIcon name={name} /> <span className="text-accent">{name}</span>
                  <span className="text-ok tabular-nums">{n}</span>
                </p>
              ))}
            </div>
          </>
        ) : topic === "terminal" ? (
          <>
            <Prompt>
              Add a regression test for <FileMark name={file} />.
            </Prompt>
            <By icon="claude" name="Claude Opus 5.5" worked="42s" />
            <ToolRow>Read src/{file}</ToolRow>
            <ToolRow note="+7">Write src/{testFile}</ToolRow>
            <p className="mt-2 text-sm leading-relaxed">
              The test renders the list with no entries and checks that the empty state explains itself. I haven't run it yet.
            </p>
          </>
        ) : (
          <>
            <Prompt>Start the dev server so I can check the empty state.</Prompt>
            <By icon="claude" name="Claude Opus 5.5" worked="9s" />
            <ToolRow>Run npm run dev</ToolRow>
            <p className="mt-2 text-sm leading-relaxed">
              The dev server is running at{" "}
              <span data-hit="url" className="text-accent underline underline-offset-2">
                http://localhost:5173
              </span>
              . The activity page shows the new empty state.
            </p>
          </>
        )}
      </div>
      <div className={`px-4 pb-4 ${full ? "mx-auto w-full max-w-[720px]" : ""}`}>
        <Composer
          busy={topic === "agents"}
          placeholder={topic === "agents" ? "Write your next message while this one finishes" : undefined}
          text={
            view === "reference" ? (
              <>
                <FileMark name={testFile} /> <span className="caret" />
              </>
            ) : undefined
          }
        />
      </div>
    </section>
  );
}

export default function WorkspaceDemo({ topic }: { topic: WorkspaceTopic }) {
  const frame = useRef<HTMLDivElement>(null);
  const pointer = useRef<HTMLDivElement>(null);
  const script = scripts[topic];
  const { scene, view, playing, reduced, control } = usePlayback(script, frame, stills[topic]);
  const typed = useTyped(view === "edit" ? added : view === "run" ? testCommand : "", playing, reduced, view === "run" ? 1 : 2);
  usePointer(frame, pointer, scene.target, !reduced);
  const linking = topic === "preview" && view === "link";
  return (
    <Stage
      wide={[1280, 600]}
      compact={[800, 680]}
      phone={[400, 480]}
      frame={frame}
      label={`Taverly workspace demonstration: ${topic === "agents" ? "subagents" : topic === "files" ? "files" : topic === "terminal" ? "terminal" : "browser"}`}
      caption={scene.caption}
      control={control}
    >
      {(compact) => {
        // A narrow window shows one side at a time, and a referenced file lands in the conversation.
        const showPane = !linking && !(compact && view === "reference");
        return (
        <>
          <Window>
            {(!compact || !showPane) && <Thread topic={topic} view={view} full={!showPane} />}
            {showPane && (
              <section className={`flex min-w-0 flex-1 flex-col bg-surface ${compact ? "" : "border-l border-line"}`}>
                {topic === "agents" ? <Subagents view={view} /> : topic === "files" ? <Files view={view} typed={typed} /> : topic === "terminal" ? <Shell view={view} typed={typed} /> : <Browser view={view} />}
              </section>
            )}
          </Window>
          <Pointer pointer={pointer} />
        </>
        );
      }}
    </Stage>
  );
}
