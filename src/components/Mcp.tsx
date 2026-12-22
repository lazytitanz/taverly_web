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

/** Curves joining evenly spaced rows to one point, stretched to fill the gap between two columns. */
function Fan({ rows, out }: { rows: number; out?: boolean }) {
  return (
    <svg className="map-fan" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => {
        const y = ((i + 0.5) / rows) * 100;
        return <path key={i} d={out ? `M0 50 C55 50 45 ${y} 100 ${y}` : `M0 ${y} C55 ${y} 45 50 100 50`} />;
      })}
    </svg>
  );
}

export function Mcp() {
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
              {HARNESSES.map((h) => (
                <li key={h.name}>{h.provider}</li>
              ))}
            </ul>
            <div className="map-crossing" aria-hidden="true">
              {HARNESSES.map((h) => (
                <i key={h.name} />
              ))}
            </div>

            <ul className="map-harnesses">
              {HARNESSES.map((h) => (
                <li key={h.name}>
                  <BrandIcon icon={h.icon} size={22} />
                  {h.name}
                </li>
              ))}
            </ul>

            <div className="map-link">
              <Fan rows={HARNESSES.length} />
              <abbr title="Agent Client Protocol">ACP</abbr>
            </div>

            <div className="map-hub">
              <p className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
                <TaverlyMark size={28} /> Taverly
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

            <div className="map-link">
              <Fan rows={TOOLS.length} out />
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
            Each harness still sends prompts and code to its own model provider, using its own sign-in. MCP servers you
            add may contact outside services too.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
