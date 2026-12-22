import { useRef } from "react";
import { Check, CheckCheck, History, ShieldAlert, ShieldCheck, ShieldQuestionMark, X } from "lucide-react";
import { BrandIcon } from "../components/Brand";
import { usePlayback, usePointer, type Beat } from "./playback";
import { Pointer, Stage } from "./Stage";
import { By, ChatHeader, Composer, Prompt, Tail, ToolRow } from "./parts";
import { Usage } from "./Usage";
import { file } from "./fixtures";
import "./desktop.css";

export type ControlTopic = "permissions" | "usage";

const scripts: Record<ControlTopic, Beat[]> = {
  permissions: [
    { view: "modes", caption: "Each thread has a permission mode. Pick how much may happen without asking.", target: "mode-auto", duration: 3200 },
    { view: "auto", caption: "With safe operations auto-approved, reads and searches inside the project go ahead.", duration: 2800 },
    { view: "request", caption: "Anything sensitive still asks, showing the exact command and its risk.", target: "allow", duration: 4400 },
    { view: "approved", caption: "Allowed once: this command runs, and the next install asks again.", duration: 3000 },
  ],
  usage: [
    { view: "limits", caption: "What is left of each plan, drawn to one scale, and when it comes back.", target: "view-tokens", duration: 4200 },
    { view: "tokens", caption: "Tokens by day and provider, and how much came from the cache.", target: "view-cost", duration: 3800 },
    { view: "cost", caption: "What the same tokens would cost at public API prices. An estimate, not a bill.", duration: 3600 },
  ],
};

// ---------- Permissions ----------

const MODES = [
  { id: "ask", name: "Ask every time", detail: "Agents pause for your answer whenever their harness asks for permission." },
  { id: "auto", name: "Auto-approve safe operations", detail: "Reading, searching and editing files inside the project go ahead, as do a few read-only checks. Anything else still asks." },
  { id: "full", name: "Full access", detail: "Everything the harness asks about goes ahead, where it supports this mode. Requests for secrets still ask." },
];

const command = "npm install --save-dev @testing-library/user-event";

const MODE_ICON = { ask: ShieldQuestionMark, auto: ShieldCheck, full: ShieldAlert };

function ModeMenu() {
  return (
    <div className="absolute bottom-full left-0 z-30 mb-1.5 w-92 phone:w-full overflow-hidden rounded-xl border border-line-strong bg-raised text-sm shadow-lift">
      <div className="px-3.5 pt-3 pb-2">
        <h2 className="text-xs text-soft">Permissions in this thread</h2>
        <p className="mt-0.5 flex items-baseline gap-x-2 font-semibold">
          Ask every time <span className="text-xs font-normal text-soft">Inherited from project</span>
        </p>
      </div>
      <div className="border-t border-line p-1.5">
        {MODES.map((mode) => {
          const checked = mode.id === "ask";
          const Icon = MODE_ICON[mode.id as keyof typeof MODE_ICON];
          return (
            <div
              key={mode.id}
              data-hit={`mode-${mode.id}`}
              className={`flex items-start gap-2.5 rounded-md px-2 py-1.5 ${checked ? "bg-inset" : ""}`}
            >
              <Icon size={15} className={`mt-0.5 shrink-0 ${mode.id === "full" ? "text-warn" : "text-faint"}`} />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{mode.name}</span>
                <span className="block text-xs text-soft">{mode.detail}</span>
              </span>
              <span className="mt-0.5 w-4 shrink-0 text-accent">{checked && <Check size={15} />}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PermissionBar() {
  const scopes: [string, typeof Check, boolean, string?][] = [
    ["Allow once", Check, true, "allow"],
    ["Allow for this session", History, false],
    ["Always allow in this project", CheckCheck, false],
  ];
  return (
    <section className="mb-2 overflow-hidden rounded-xl border border-warn bg-raised shadow-lift">
      <div className="px-4 py-3">
        <p className="flex items-center gap-2 text-xs text-soft">
          <BrandIcon icon="claude" size={14} /> Claude needs your permission
        </p>
        <h2 className="mt-1.5 text-sm font-semibold">Run {command}</h2>
        <p className="mt-1 text-sm text-soft">Adds a development dependency from the npm registry.</p>
        <div className="mt-2 flex items-start gap-2 text-xs text-soft">
          <span className="inline-flex shrink-0 items-center gap-1 rounded border border-warn/60 bg-warn-wash px-1.5 py-px font-medium text-warn">
            <ShieldAlert size={12} /> Sensitive
          </span>
          <span className="py-px">Installs packages from the network and runs their install scripts.</span>
        </div>
      </div>
      <div className="border-t border-line bg-surface px-4 py-2.5">
        <div className="flex flex-wrap gap-1.5">
          {scopes.map(([label, Icon, primary, hit]) => (
            <span
              key={label}
              data-hit={hit}
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium ${primary ? "bg-accent text-on-accent" : "border border-line-strong bg-raised"}`}
            >
              <Icon size={14} /> {label}
            </span>
          ))}
          <span className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-bad bg-raised px-2.5 text-sm font-medium text-bad">
            <X size={14} /> Deny
          </span>
          <span className="inline-flex min-h-8 items-center rounded-md px-2.5 text-sm font-medium text-soft">Cancel</span>
        </div>
        <p className="mt-2 text-xs text-faint">
          Session and project approvals remember this operation: <code className="font-mono text-soft">npm install</code>
        </p>
      </div>
    </section>
  );
}

function Permissions({ view }: { view: string }) {
  const working = view !== "modes";
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-line-strong bg-surface">
      <ChatHeader title="Empty activity state" pad={false} />
      <div className="mx-auto w-[calc(100%-48px)] phone:w-[calc(100%-24px)] max-w-[700px] min-h-0 flex-1 overflow-hidden pt-6">
        <Prompt>Add a test that types into the activity filter, then run it.</Prompt>
        {working && <By icon="claude" name="Claude Opus 5.5" working={view === "auto" ? "4s" : view === "request" ? "9s" : "14s"} />}
        {working && (
          <>
            <p className="text-sm leading-relaxed">I'll check how the filter is wired before writing the test.</p>
            <div className="mt-2">
              <ToolRow>Read src/{file}</ToolRow>
              <ToolRow>Search for "useFilter" in src</ToolRow>
              {view === "approved" && <ToolRow done={false}>Run {command}</ToolRow>}
            </div>
            {view === "auto" && <Tail>Working</Tail>}
            {view !== "auto" && view !== "approved" && (
              <p className="mt-2 text-sm leading-relaxed">The test needs user-event, which isn't installed yet.</p>
            )}
          </>
        )}
      </div>
      <div className="mx-auto w-[calc(100%-48px)] phone:w-[calc(100%-24px)] max-w-[700px] pb-5">
        {view === "request" && <PermissionBar />}
        <Composer
          busy={working}
          placeholder={working ? "Write your next message while this one finishes" : "Message Claude"}
          className={view === "modes" ? "z-3" : ""}
        >
          {view === "modes" && <ModeMenu />}
        </Composer>
      </div>
    </div>
  );
}

export default function ControlDemo({ topic }: { topic: ControlTopic }) {
  const frame = useRef<HTMLDivElement>(null);
  const pointer = useRef<HTMLDivElement>(null);
  const { scene, view, reduced, control } = usePlayback(scripts[topic], frame, topic === "permissions" ? 2 : 0);
  usePointer(frame, pointer, scene.target, !reduced);
  return (
    <Stage
      wide={topic === "permissions" ? [1000, 600] : [1240, 700]}
      compact={topic === "permissions" ? [760, 640] : [800, 780]}
      phone={topic === "permissions" ? [400, 640] : [400, 745]}
      frame={frame}
      label={topic === "permissions" ? "A permission request in a Taverly thread" : "Provider usage in Taverly settings"}
      caption={scene.caption}
      control={control}
    >
      {(compact, phone) => (
        <>
          {topic === "permissions" ? <Permissions view={view} /> : <Usage view={view} compact={compact} width={phone ? phone - 34 : compact ? 734 : 910} />}
          <Pointer pointer={pointer} />
        </>
      )}
    </Stage>
  );
}


