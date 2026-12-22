import { useState } from "react";
import { FolderTree, GitFork, Globe, KeyRound, MessagesSquare, Plug } from "lucide-react";
import { BrandIcon, TaverlyMark, type IconKey } from "./Brand";
import { SectionHead } from "./ui";
import "./mcp.css";

const HARNESSES: { icon: IconKey; name: string; provider: string }[] = [
  { icon: "antigravity", name: "Google Antigravity", provider: "Google" },
  { icon: "claude", name: "Claude", provider: "Anthropic" },
  { icon: "codex", name: "Codex", provider: "OpenAI" },
  { icon: "cursor", name: "Cursor", provider: "Anysphere" },
  { icon: "grok", name: "Grok Build", provider: "xAI" },
  { icon: "custom", name: "Any ACP agent", provider: "Its own provider" },
];

const TOOLS = [
  { Icon: GitFork, name: "Delegation", text: "Hand work to another harness" },
  { Icon: FolderTree, name: "Workspace", text: "Threads, worktrees and files" },
  { Icon: Globe, name: "Preview", text: "Open your running app" },
  { Icon: Plug, name: "Servers you add", text: "Shared with every agent" },
];

/** Curves joining evenly spaced rows to one port, stretched to fill the gap. Lit curves are drawn last, on top. */
function Fan({ rows, lit, out }: { rows: number; lit: number | "all"; out?: boolean }) {
  const isLit = (i: number) => lit === "all" || lit === i;
  const order = Array.from({ length: rows }, (_, i) => i).sort((a, b) => Number(isLit(a)) - Number(isLit(b)));
  return (
    <svg className="map-fan" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {order.map((i) => {
        const y = ((i + 0.5) / rows) * 100;
        return (
          <path
            key={i}
            data-lit={isLit(i) || undefined}
            d={out ? `M0 50 C60 50 40 ${y} 100 ${y}` : `M0 ${y} C60 ${y} 40 50 100 50`}
          />
        );
      })}
    </svg>
  );
}

export function Mcp() {
  /** The harness whose route is lit. Pointing at, focusing or tapping another one moves it; scrolling past does not. */
  const [active, setActive] = useState(1);
  const chosen = HARNESSES[active];
  return (
    <section id="mcp" aria-labelledby="mcp-title" className="border-t border-line py-20 lg:py-28">
      <div className="wrap">
        <SectionHead title={"Set up a tool once, use\u00a0it from every agent"} id="mcp-title">
          <p>
            Harnesses connect to Taverly over the Agent Client Protocol (ACP). Taverly gives them all the same tools
            over the Model Context Protocol (MCP), and keeps your projects and secrets on your machine.
          </p>
        </SectionHead>

        <figure className="mt-12" aria-label="How harnesses, Taverly and tools connect on your machine">
          <div className="map">
            <div className="map-machine" aria-hidden="true" />
            <p className="map-outside-title">Model providers</p>
            <p className="map-machine-title">Your machine</p>

            <ul className="map-providers">
              {HARNESSES.map((h, i) => (
                <li key={h.name} data-lit={i === active || undefined}>
                  {h.provider}
                </li>
              ))}
            </ul>
            <div className="map-crossing" aria-hidden="true">
              {HARNESSES.map((h, i) => (
                <i key={h.name} data-lit={i === active || undefined} />
              ))}
            </div>

            <ul className="map-harnesses">
              {HARNESSES.map((h, i) => (
                <li key={h.name}>
                  <button
                    type="button"
                    aria-pressed={i === active}
                    onClick={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onPointerMove={(e) => e.pointerType === "mouse" && setActive(i)}
                  >
                    <BrandIcon icon={h.icon} size={24} />
                    {h.name}
                  </button>
                </li>
              ))}
            </ul>

            <div className="map-link map-link-in">
              <Fan rows={HARNESSES.length} lit={active} />
              <abbr title="Agent Client Protocol">ACP</abbr>
            </div>

            <div className="map-hub">
              <p className="flex items-center gap-3 text-2xl font-semibold tracking-tight">
                <TaverlyMark size={36} /> Taverly
              </p>
              <dl>
                <div>
                  <dt>
                    <MessagesSquare size={16} aria-hidden="true" /> Projects and conversations
                  </dt>
                  <dd>Stored locally</dd>
                </div>
                <div>
                  <dt>
                    <KeyRound size={16} aria-hidden="true" /> Secret vault
                  </dt>
                  <dd>Asks before a tool uses a secret</dd>
                </div>
              </dl>
            </div>

            <div className="map-link map-link-out">
              <Fan rows={TOOLS.length} lit="all" out />
              <abbr title="Model Context Protocol">MCP</abbr>
            </div>

            <ul className="map-tools">
              {TOOLS.map(({ Icon, name, text }) => (
                <li key={name}>
                  <Icon size={18} aria-hidden="true" className="shrink-0 text-soft" />
                  <span>
                    <b>{name}</b>
                    {text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <figcaption className="mt-5 max-w-[44rem] text-[15px] text-soft">
            {chosen.icon === "custom" ? "Any other ACP agent" : chosen.name} still sends prompts and code to{" "}
            {chosen.icon === "custom" ? "its own provider" : chosen.provider}, using its own sign-in. MCP servers you add
            may contact outside services too.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
