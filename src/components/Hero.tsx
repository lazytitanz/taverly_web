import { ArrowDown } from 'lucide-react';
import Desktop from '../demo/Desktop';

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="pt-16 pb-20 sm:pt-24 lg:pt-28 lg:pb-28">
      <div className="wrap">
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
          <h1 id="hero-title" className="hero-title">
            <span className="md:block">One workspace for </span>
            <span className="md:block">Claude, Codex, Grok </span>
            <span className="md:block">and beyond.</span>
          </h1>
          <p className="lede mx-auto mt-6 max-w-[36rem] text-[1.125rem] sm:mt-7">
            Bring your coding agents together. Delegate across providers, work in parallel, and review every change from
            one native desktop workspace.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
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
          <p className="mt-6 max-w-[34rem] text-[15px] text-balance text-soft">
            Free, and open source soon. Uses the CLI sign-ins you already have, with no Taverly account. Projects and
            conversations are stored on your machine.
          </p>
        </div>

        <div id="workspace" className="mt-14 scroll-mt-20 sm:mt-20">
          <h2 className="sr-only">Watch a cross-provider workflow</h2>
          <Desktop />
        </div>
      </div>
    </section>
  );
}
