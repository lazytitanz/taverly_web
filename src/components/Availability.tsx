import { DOCS, GUIDES, LEAD, SECTIONS } from './Header';
import './footer.css';
import './line.css';

const NEEDS = [
  {
    term: 'Windows first',
    detail: 'Taverly is being tested on Windows now. Linux is in development, and macOS is planned for later.',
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

/** The end of the page, and of the handoff line, which comes back to finish at the headline. */
export function Availability() {
  return (
    <section aria-labelledby="availability-title" id="availability" className="scroll-mt-14 border-t border-line py-20 lg:pt-36 lg:pb-28">
      <div className="wrap">
        <h2 id="availability-title" className="hero-title">
          <span className="block">Coming soon </span>
          <span className="line-row">
            <span className="line-word" data-end="">
              to Windows.
            </span>
            <i className="line-in" aria-hidden="true" />
          </span>
        </h2>
        <p className="lede mt-7">Free, and open source soon. Downloads open here once testing is finished.</p>
        <a
          href={DOCS}
          className="mt-8 inline-flex h-11 items-center rounded-lg bg-accent px-5 text-[15px] font-medium text-on-accent transition-colors hover:bg-accent-strong"
        >
          Read the docs
        </a>
        <h3 className="mt-16 text-[15px] text-soft lg:mt-20">What you'll need</h3>
        <dl className="mt-4 grid grid-cols-1 gap-x-10 gap-y-6 border-t border-line pt-6 md:grid-cols-3">
          {NEEDS.map((need) => (
            <div key={need.term}>
              <dt className="heading text-[17px]">{need.term}</dt>
              <dd className="mt-1.5 text-pretty text-soft">{need.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Add Privacy, Terms and Contact here once those pages exist. */
const COLUMNS = [
  { title: 'On this page', links: [LEAD, ...SECTIONS] },
  { title: 'In the docs', links: [...GUIDES, { href: DOCS, label: 'All documentation' }] },
];

/** Dark in every theme, so it uses Midnight's tokens for text and focus rings. */
export function Footer() {
  return (
    <footer data-theme="midnight" className="footer">
      <div className="wrap footer-grid">
        <svg viewBox="94 134 312 258" aria-hidden="true" className="footer-mark">
          <path fill="#f4f3f1" d="M150 134H326L283 200V392H215V199H94L138 141Q143 134 150 134Z" />
          <path fill="#7f5bff" d="M329 134H406L335 204H310Z" />
        </svg>
        <div className="footer-text">
          <p className="title">Taverly</p>
          <p className="mt-3 text-[17px] text-soft">Local-first. Built on ACP and MCP.</p>
          <nav aria-label="Footer" className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 min-[420px]:grid-cols-2">
            {COLUMNS.map(({ title, links }) => (
              <div key={title}>
                <h2 className="text-sm text-soft">{title}</h2>
                <ul className="mt-2">
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <a href={href} className="inline-block py-1.5 font-medium text-ink underline-offset-4 hover:underline">
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="mt-12 text-sm text-soft">
            <p>© 2026 Taverly. All rights reserved.</p>
            <p className="mt-2 max-w-[80ch] text-[13px] leading-relaxed text-pretty">
              Taverly is independent of, and not endorsed by, the providers and projects named on this site. All third-party
              trademarks and logos remain the property of their respective owners.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
