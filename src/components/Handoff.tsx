import { useState, type ReactNode } from "react";
import { ArrowLeftRight, ChevronDown } from "lucide-react";
import { BrandIcon } from "./Brand";
import "./handoff.css";

/** What the new session is given, as Taverly writes it. The panel shows its opening and the first 2 of its 12 messages. */
const GIVEN: ReactNode[] = [
  "[Taverly context handoff]",
  'This thread switched from provider "claude" to "codex". A fresh session has been started; prior provider-private session state was not carried over. Below is a redacted excerpt of recent conversation history (12 messages) for context:',
  <>
    User: Point the activity feed at staging. The token is <mark>[REDACTED]</mark>.
  </>,
  "Assistant (claude): Done. The feed loads from staging now. ActivityList renders nothing when the feed is empty, so the panel collapses to zero height.",
];

/** One conversation drawn as a single line: Claude's violet until the switch, Codex's cobalt after it. */
export function Handoff() {
  const [open, setOpen] = useState(true);
  return (
    <section id="harnesses" aria-labelledby="harnesses-title" className="border-t border-line">
      <div className="wrap grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-20">
        <div className="pt-20 lg:py-28">
          <div className="lg:sticky lg:top-28">
            <h2 id="harnesses-title" className="title">
              <span className="block">
                Switch providers <span className="whitespace-nowrap">mid-thread,</span>
              </span>{" "}
              <span className="block">see exactly what carries over</span>
            </h2>
            <p className="lede mt-5">
              Move a conversation from Claude to Codex, and Taverly shows the exact text the new session was given and what
              stayed behind.
            </p>
            <p className="mt-5 max-w-[40rem] text-pretty text-soft">
              It works with the coding harnesses you already use, through their own CLIs and sign-ins, and adds no AI
              subscription of its own.
            </p>
          </div>
        </div>

        <ol className="thread" aria-label="A sample conversation that moves from Claude to Codex">
          <li data-by="claude">
            <span className="thread-node thread-agent">
              <BrandIcon icon="claude" size={24} />
            </span>
            <p className="thread-name">Claude</p>
            <p className="thread-says">
              The panel keeps its height now, so the layout no longer jumps. Next, the list could use a proper empty state.
            </p>
          </li>

          <li data-by="switch">
            <span className="thread-node thread-switch" aria-hidden="true">
              <ArrowLeftRight size={18} />
            </span>
            <h3 className="heading pt-1.5 text-xl">Switched from Claude to Codex</h3>
            <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-accent">Given to Codex</dt>
                <dd className="mt-1 text-[15px] text-soft">The last 12 of 14 messages, with 1 secret redacted</dd>
              </div>
              <div>
                <dt className="font-semibold text-violet">Stayed with Claude</dt>
                <dd className="mt-1 text-[15px] text-soft">
                  2 older messages, 9 tool calls, 3 reasoning blocks and its session memory
                </dd>
              </div>
            </dl>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="handoff-given"
              onClick={() => setOpen(!open)}
              className="mt-5 -ml-1 inline-flex min-h-10 items-center gap-1.5 rounded-md px-1 text-[15px] font-medium text-ink underline-offset-4 hover:underline"
            >
              <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${open ? "" : "-rotate-90"}`} />
              {open ? "Hide" : "Show"} exactly what Codex was given
            </button>
            <div id="handoff-given" className="thread-given" data-open={open || undefined} inert={!open}>
              <div>
                <div className="thread-text">
                  {GIVEN.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                  <p className="font-sans text-faint">10 more messages follow</p>
                </div>
              </div>
            </div>
          </li>

          <li data-by="codex">
            <span className="thread-node thread-agent">
              <BrandIcon icon="codex" size={24} />
            </span>
            <p className="thread-name">Codex</p>
            <p className="thread-says">
              Updated the empty state to read “No activity yet. Runs and edits will show up here.”
            </p>
            <p className="mt-6 text-sm text-faint">Sample conversation, shortened</p>
          </li>
        </ol>
      </div>
    </section>
  );
}
