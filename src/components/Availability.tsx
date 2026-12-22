import { TaverlyMark } from './Brand';
import { DOCS } from './Header';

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

/** Add Privacy, Terms and Contact here once those pages exist. */
const LINKS = [
  { href: DOCS, label: 'Documentation' },
  { href: `${DOCS}availability/`, label: 'Requirements' },
];

export function Footer() {
  return (
    <footer className="border-t border-line py-10 text-sm text-soft">
      <div className="wrap">
        <p className="flex items-center gap-2.5 text-base font-semibold text-ink">
          <TaverlyMark size={24} />
          Taverly
        </p>
        <p className="mt-3">Local-first. Built on ACP and MCP.</p>
        <div className="mt-6 border-t border-line pt-4">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6">
              {LINKS.map(({ href, label }) => (
                <li key={href}>
                  <a href={href} className="inline-block py-2 text-ink underline-offset-4 hover:underline">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-2">© 2026 Taverly. All rights reserved.</p>
          <p className="mt-3 max-w-[80ch] text-xs leading-relaxed text-pretty text-faint">
            Taverly is independent of, and not endorsed by, the providers and projects named on this site. All third-party
            trademarks and logos remain the property of their respective owners.
          </p>
        </div>
      </div>
    </footer>
  );
}
