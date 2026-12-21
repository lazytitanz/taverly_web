import type { Agent } from "./parts";

export const file = "ActivityList.tsx";
export const testFile = "activity.test.tsx";
/** The hero's message: `@Act` is typed, the file is chosen, and the rest follows it. */
export const promptStart = "Give ";
export const promptRest = " an empty state and add a regression test.";
export const firstReply =
  "I'll split this between two agents: Codex takes the component change and Grok Build writes the regression test.";
export const finalReply =
  "Both changes are in. The empty list now explains where new activity will appear, and the regression test passes.";

export const codex = (over: Partial<Agent> = {}): Agent => ({
  icon: "codex",
  provider: "Codex, GPT-6.3 Astra",
  title: "Handle the empty list",
  status: "running",
  elapsed: "12s",
  branch: "taverly/empty-list",
  ...over,
});
export const grok = (over: Partial<Agent> = {}): Agent => ({
  icon: "grok",
  provider: "Grok Build, Grok 4.7",
  title: "Cover the empty state",
  status: "running",
  elapsed: "9s",
  branch: "taverly/empty-test",
  ...over,
});

export type Line = [kind: " " | "+" | "-", text: string];

export const sourceBefore = [
  "import { Entries } from './Entries';",
  "",
  "export function ActivityList({ entries }) {",
  "  return <Entries items={entries} />;",
  "}",
];

export const diffLines: Line[] = [
  [" ", "import { Entries } from './Entries';"],
  ["+", "import { EmptyState } from './EmptyState';"],
  [" ", ""],
  [" ", "export function ActivityList({ entries }) {"],
  ["+", "  if (entries.length === 0) {"],
  ["+", "    return ("],
  ["+", "      <EmptyState"],
  ["+", '        title="No activity yet"'],
  ["+", '        hint="New entries will appear here."'],
  ["+", "      />"],
  ["+", "    );"],
  ["+", "  }"],
  [" ", "  return <Entries items={entries} />;"],
  [" ", "}"],
];

export const sourceAfter = diffLines.filter(([k]) => k !== "-").map(([, t]) => t);

export const testLines = [
  "import { render, screen } from '@testing-library/react';",
  "import { ActivityList } from './ActivityList';",
  "",
  "test('explains an empty list', () => {",
  "  render(<ActivityList entries={[]} />);",
  "  expect(screen.getByText('No activity yet')).toBeVisible();",
  "});",
];

/** Light-touch highlighting: strings, keywords and JSX tags, in the app's editor colours. */
export function Code({ text }: { text: string }) {
  const parts = text.split(/('[^']*'|"[^"]*"|\b(?:import|from|export|function|return|if|const|test)\b|<\/?[A-Z]\w*|\/>)/g);
  return (
    <>
      {parts.map((part, i) =>
        !part ? null : /^['"]/.test(part) ? (
          <span key={i} className="text-ok">
            {part}
          </span>
        ) : /^(import|from|export|function|return|if|const|test)$/.test(part) ? (
          <span key={i} className="text-violet">
            {part}
          </span>
        ) : /^(<\/?[A-Z]|\/>)/.test(part) ? (
          <span key={i} className="text-accent">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function DiffView({ lines, from = 0 }: { lines: Line[]; from?: number }) {
  let n = from;
  return (
    <pre className="min-h-0 flex-1 overflow-hidden py-2 font-mono text-[12.5px] leading-[1.75]">
      {lines.map(([kind, text], i) => {
        if (kind !== "-") n++;
        return (
          <span
            key={i}
            className={`flex pr-4 ${kind === "+" ? "bg-ok-wash" : kind === "-" ? "bg-bad-wash" : ""}`}
          >
            <i className="w-11 shrink-0 pr-3 text-right text-faint not-italic tabular-nums">{kind === "-" ? "" : n}</i>
            <i className={`w-4 shrink-0 not-italic ${kind === "+" ? "text-ok" : kind === "-" ? "text-bad" : ""}`}>
              {kind === " " ? "" : kind}
            </i>
            <span className="min-w-0 whitespace-pre">
              <Code text={text} />
            </span>
          </span>
        );
      })}
    </pre>
  );
}

export function SourceView({ lines, highlight, typing }: { lines: string[]; highlight?: number; typing?: number }) {
  return (
    <pre className="min-h-0 flex-1 overflow-hidden py-2 font-mono text-[12.5px] leading-[1.75]">
      {lines.map((text, i) => (
        <span key={i} className={`flex pr-4 ${highlight === i ? "bg-accent-wash" : ""}`}>
          <i className="w-11 shrink-0 pr-4 text-right text-faint not-italic tabular-nums">{i + 1}</i>
          <span className="min-w-0 whitespace-pre">
            <Code text={text} />
            {typing === i && <span className="caret" />}
          </span>
        </span>
      ))}
    </pre>
  );
}
