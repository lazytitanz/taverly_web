import { TaverlyMark } from './Brand';

const NEEDS = [
  {
    term: 'Windows',
    detail: 'The first release is for Windows. Taverly is being tested on it now.',
  },
  {
    term: 'The harnesses you already use',
    detail:
      'The official CLI for each one, signed in to your own account: Google Antigravity, Claude, Codex, Grok Build, Cursor or any other ACP agent.',
  },
  {
    term: 'No Taverly account',
    detail: 'Taverly runs on your computer, and your projects and conversations stay there.',
  },
];

export function Availability() {
  return (
    <section aria-labelledby="availability-title" id="availability" className="scroll-mt-14 border-t border-line py-20 lg:py-28">
      <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="availability-title" className="title">
            Coming soon to Windows
          </h2>
          <p className="lede mt-4 max-w-[34ch]">Downloads open here once testing is finished.</p>
        </div>
        <div className="lg:col-span-7">
          <h3 className="text-sm font-medium text-soft">What you'll need</h3>
          <dl className="mt-4 border-t border-line">
            {NEEDS.map((need) => (
              <div key={need.term} className="grid grid-cols-1 gap-1 border-b border-line py-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
                <dt className="heading text-[17px]">{need.term}</dt>
                <dd className="max-w-[58ch] text-pretty text-soft">{need.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

const TRADEMARKS =
  'Claude is a trademark of Anthropic, PBC. Codex is a trademark of OpenAI. Grok is a trademark of xAI. Google Antigravity and Gemini are trademarks of Google LLC. Cursor is a trademark of Anysphere, Inc.';

export function Footer() {
  return (
    <footer className="border-t border-line py-10">
      <div className="wrap text-sm text-faint">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <span className="flex items-center gap-2 font-semibold text-ink">
            <TaverlyMark size={18} />
            Taverly
          </span>
          <span>Local-first. Built on the Agent Client Protocol and the Model Context Protocol.</span>
        </div>
        <div className="mt-8 grid gap-2 border-t border-line pt-6 text-xs leading-relaxed">
          <p className="text-soft">© 2026 Taverly. All rights reserved.</p>
          <p className="max-w-[96ch] text-pretty">
            {TRADEMARKS} Taverly is not affiliated with or endorsed by any of these companies; their names are used only to
            describe the tools Taverly works with.
          </p>
        </div>
      </div>
    </footer>
  );
}
