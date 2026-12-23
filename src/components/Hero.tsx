import { ArrowDown } from 'lucide-react';
import Desktop from '../demo/Desktop';
import { BrandIcon, type IconKey } from './Brand';
import './line.css';

const AGENTS: [icon: IconKey, name: string][] = [
  ['claude', 'Claude'],
  ['codex', 'Codex'],
  ['grok', 'Grok Build'],
  ['antigravity', 'Google Antigravity'],
  ['cursor', 'Cursor'],
  ['custom', 'Any other ACP agent'],
];

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="overflow-y-clip pt-14 pb-20 sm:pt-20 lg:pb-28">
      <div className="wrap">
        <h1 id="hero-title" className="hero-title">
          <span className="block">Switch coding agents </span>
          <span className="block">without losing </span>
          <span className="line-row">
            <span className="line-word">the thread.</span>
            <i className="line-out" aria-hidden="true" />
          </span>
        </h1>
        <div className="line-grid mt-7 gap-y-10 lg:mt-9">
          <div>
            <p className="lede">
              Run Claude, Codex, Grok and more in one desktop app. Move a conversation between them, and see exactly what the
              next agent was given.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a
                href="#workspace"
                className="group inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-5 text-[15px] font-medium text-on-accent transition-colors hover:bg-accent-strong"
              >
                Explore the workspace
                <ArrowDown size={16} aria-hidden="true" className="transition-transform group-hover:translate-y-0.5" />
              </a>
              <a href="#availability" className="text-[15px] font-medium text-soft underline-offset-4 hover:text-ink hover:underline">
                Coming soon to Windows
              </a>
            </div>
          </div>
          <div className="lg:pl-16">
            <h2 className="text-[15px] text-soft">Works with the agents you already use</h2>
            <ul className="mt-4 grid max-w-md grid-cols-2 gap-x-6 gap-y-3">
              {AGENTS.map(([icon, name]) => (
                <li key={name} className="flex items-center gap-2.5 text-[15px] font-medium">
                  <BrandIcon icon={icon} size={24} />
                  {name}
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-[34rem] text-[15px] text-pretty text-soft">
              Free, and open source soon. Uses the CLI sign-ins you already have, with no Taverly account. Projects and
              conversations are stored on your machine.
            </p>
          </div>
        </div>

        <div id="workspace" className="relative z-1 mt-14 scroll-mt-20 sm:mt-16">
          <h2 className="sr-only">Watch a cross-provider workflow</h2>
          <Desktop />
        </div>
      </div>
    </section>
  );
}
