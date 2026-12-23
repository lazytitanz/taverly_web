import { useRef, type ReactNode } from "react";
import { FileDiff, GitFork } from "lucide-react";
import { BrandIcon } from "../components/Brand";
import { usePlayback, usePointer, useTyped, type Beat } from "./playback";
import { Pointer, Stage } from "./Stage";
import {
  By,
  ChatHeader,
  Composer,
  DelegationCard,
  FileBar,
  MentionMenu,
  Prompt,
  Sidebar,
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
import { codex, DiffView, diffLines, file, finalReply, firstReply, grok, promptRest, promptStart, testFile } from "./fixtures";
import "./desktop.css";

type View = "mention" | "draft" | "reply" | "delegate" | "progress" | "child" | "result" | "diff";

const title = "Empty activity state";

/** Opens with agents already at work, then loops round to how the thread began. */
const script: Beat<View>[] = [
  { view: "delegate", caption: "Codex and Grok Build start independent subagents in their own worktrees.", target: "grok", duration: 3200 },
  { view: "progress", caption: "Live progress: Codex finishes while Grok Build is still working.", target: "grok", duration: 3000 },
  { view: "child", caption: "Inspect a subagent's own conversation without leaving the parent thread.", duration: 3400 },
  { view: "result", caption: "Results report back into the parent conversation automatically.", target: "changed", duration: 3600 },
  { view: "diff", caption: "Review the combined change in the workspace beside the conversation.", duration: 4200 },
  { view: "mention", caption: "Type @ and a file name to point an agent at a file in the project.", target: "mention", duration: 2800 },
  { view: "draft", caption: "The file becomes part of the message.", target: "send", duration: 2800 },
  { view: "reply", caption: "Claude plans the work and splits it between two harnesses.", duration: 2800 },
];
const STILL = script.findIndex((beat) => beat.view === "result");

const drafting = (view: View) => view === "mention" || view === "draft";
const settled = (view: View) => view === "result" || view === "diff";
/** How long Claude has been at it, by the time each beat comes round. */
const working: Partial<Record<View, string>> = { reply: "3s", delegate: "12s", progress: "41s", child: "44s" };

function agentsFor(view: View): Agent[] {
  if (view === "delegate") return [codex({ elapsed: "8s" }), grok({ elapsed: "8s" })];
  if (settled(view)) return [codex({ status: "completed", elapsed: "34s" }), grok({ status: "completed", elapsed: "46s" })];
  return [codex({ status: "completed", elapsed: "34s" }), grok({ elapsed: view === "child" ? "40s" : "37s" })];
}

/** The message as it stands: `@Act` is typed, the file is picked, and the rest follows it. */
function Draft({ view, typed }: { view: View; typed: string }): ReactNode {
  const caret = <span className="caret" />;
  if (view === "draft")
    return (
      <>
        {promptStart}
        <FileMark name={file} />
        {typed}
        {caret}
      </>
    );
  const at = typed.indexOf("@");
  if (at < 0)
    return (
      <>
        {typed}
        {caret}
      </>
    );
  return (
    <>
      {typed.slice(0, at)}
      <span className="relative inline-block">
        {typed.slice(at)}
        {caret}
        <MentionMenu
          files={[
            { name: file, folder: "src" },
            { name: testFile, folder: "src" },
          ]}
        />
      </span>
    </>
  );
}

function Conversation({ view, typed, reply, compact }: { view: View; typed: string; reply: string; compact: boolean }) {
  if (drafting(view))
    return (
      <section className="flex min-w-0 flex-1 flex-col">
        <ChatHeader title="New thread" />
        <div className="mx-auto flex w-[calc(100%-48px)] max-w-[680px] flex-1 flex-col justify-center pb-24 phone:w-[calc(100%-24px)]">
          <h3 className="text-center text-[28px] phone:text-2xl font-[620] tracking-[-0.03em]">What should we do in fieldnotes today?</h3>
          <p className="mt-1 mb-7 text-center text-soft">Start a new thread in fieldnotes.</p>
          <Composer home text={<Draft view={view} typed={typed} />} />
        </div>
      </section>
    );
  const busy = !settled(view);
  return (
    <section className="flex min-w-0 flex-1 flex-col">
      <ChatHeader
        title={title}
        beside={view !== "reply" && !compact}
        subagents={view === "reply" ? undefined : { count: 2, live: busy }}
      />
      <div className="mx-auto w-[calc(100%-40px)] max-w-[680px] min-h-0 flex-1 overflow-hidden pt-5">
        <Prompt>
          {promptStart}
          <FileMark name={file} />
          {promptRest}
        </Prompt>
        <By icon="claude" name="Claude Opus 5.5" working={working[view]} worked={busy ? undefined : "58s"} />
        <p className="text-sm leading-relaxed">{view === "reply" ? reply : firstReply}</p>
        {view !== "reply" && <DelegationCard agents={agentsFor(view)} />}
        {busy && <Tail>{view === "reply" ? "Working" : "Waiting for subagents"}</Tail>}
        {!busy && (
          <>
            <p className="text-sm leading-relaxed">{view === "result" ? reply : finalReply}</p>
            <p data-hit="changed" className="mt-3 flex w-fit items-center gap-2 rounded-lg border border-line px-2.5 py-1.5 text-[13px]">
              <FileDiff size={14} className="text-faint" /> 2 files changed
              <span className="text-ok tabular-nums">+16</span>
            </p>
          </>
        )}
      </div>
      <div className="mx-auto mb-4 w-[calc(100%-32px)] max-w-[680px] phone:w-[calc(100%-24px)]">
        <Composer busy={busy} placeholder={busy ? "Write your next message while this one finishes" : "Message Claude"} />
      </div>
    </section>
  );
}

function Workspace({ view, compact }: { view: View; compact: boolean }) {
  const agents = agentsFor(view);
  const tabs: WorkTab[] = [
    {
      title: "Subagents",
      icon: <GitFork size={14} />,
      active: view === "delegate" || view === "progress" || view === "result",
      lamp: settled(view) ? undefined : "live",
    },
  ];
  if (view === "child" || view === "result")
    tabs.push({ title: agents[1].title, icon: <BrandIcon icon="grok" size={14} />, active: view === "child" });
  if (view === "diff") tabs.push({ title: file, icon: <FileTypeIcon name={file} />, active: true });
  return (
    <section className={`flex min-w-0 flex-col border-l border-line bg-surface ${compact ? "flex-1 border-l-0" : "w-[46%]"}`}>
      <TabBar tabs={compact && view === "diff" ? tabs.slice(1) : tabs} pad />
      {view === "child" ? (
        <>
          <SubagentHead agent={agents[1]} parent={title} />
          <div className="min-h-0 flex-1 overflow-hidden px-5 pt-5 phone:px-4">
            <Prompt>Write a regression test for the empty activity list.</Prompt>
            <By icon="grok" name="Grok 4.7" working="40s" />
            <p className="text-sm leading-relaxed">The component returns early when there are no entries, so I'll render it with an empty list.</p>
            <div className="mt-2">
              <ToolRow>Read src/{file}</ToolRow>
              <ToolRow note="+7">Write src/{testFile}</ToolRow>
              <ToolRow done={false}>Run npm test -- activity</ToolRow>
            </div>
          </div>
        </>
      ) : view === "diff" ? (
        <>
          <FileBar name={file} mode="diff" />
          <DiffView lines={diffLines} />
        </>
      ) : (
        <SubagentsPane agents={agents} />
      )}
    </section>
  );
}

export default function Desktop() {
  const frame = useRef<HTMLDivElement>(null);
  const pointer = useRef<HTMLDivElement>(null);
  const { scene, view, playing, reduced, control } = usePlayback(script, frame, STILL);
  const typed = useTyped(
    view === "mention" ? `${promptStart}@Act` : view === "draft" ? promptRest : "",
    playing,
    reduced,
    view === "mention" ? 1 : 2,
  );
  const reply = useTyped(view === "result" ? finalReply : firstReply, playing && (view === "reply" || view === "result"), reduced, 3);
  usePointer(frame, pointer, scene.target, !reduced);
  const split = !drafting(view) && view !== "reply";
  return (
    <Stage
      wide={[1280, 590]}
      compact={[800, 720]}
      phone={[400, 560]}
      frame={frame}
      label="Taverly desktop demonstration: a parent agent delegating work to independent subagents"
      caption={scene.caption}
      control={control}
    >
      {(compact) => {
        // One pane at a time in a narrow window, and the result belongs to the conversation.
        const pane = split && !(compact && view === "result");
        return (
        <>
          <Window>
            {!compact && (
              <Sidebar
                threads={[
                  ...(drafting(view)
                    ? []
                    : [
                        {
                          title,
                          meta: "now",
                          icon: "claude" as const,
                          model: "Opus 5.5",
                          picked: true,
                          busy: !settled(view),
                          changed: [16, 0] as [number, number],
                          active: view === "delegate" ? 2 : view === "progress" || view === "child" ? 1 : 0,
                        },
                      ]),
                  { title: "Sync retries on reconnect", meta: "4m", icon: "codex", model: "6.3 Astra", branch: "sync-retries", busy: true },
                  { title: "Release notes for 0.9", meta: "1d", icon: "antigravity", model: "Gemini 4 Neon", changed: [24, 3] },
                ]}
              />
            )}
            {!(compact && pane) && <Conversation view={view} typed={typed} reply={reply} compact={compact} />}
            {pane && <Workspace view={view} compact={compact} />}
          </Window>
          <Pointer pointer={pointer} />
        </>
        );
      }}
    </Stage>
  );
}
