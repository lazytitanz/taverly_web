import type { ReactNode } from "react";
import {
  Activity,
  AppWindow,
  Boxes,
  ChartNoAxesCombined,
  Network,
  Palette,
  Search,
  ShieldCheck,
  Smartphone,
  SquareTerminal,
  Terminal,
  X,
} from "lucide-react";
import { BrandIcon, type IconKey } from "../components/Brand";

const providers: [icon: IconKey, name: string][] = [
  ["antigravity", "Google Antigravity"],
  ["grok", "Grok Build"],
  ["claude", "Claude"],
  ["codex", "Codex"],
  ["cursor", "Cursor"],
];

const row = (current: boolean) =>
  `flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-sm ${current ? "bg-surface font-medium shadow-[0_0_0_1px_var(--line-strong)]" : ""}`;

/** What a row belongs to on the left, its rows on the right. Provider pages and Usage hang on the same columns. */
export const SECTION = "grid gap-x-5 gap-y-3 @3xl:grid-cols-[10.75rem_minmax(0,1fr)]";
/** A name, a bar or a few words, then two figures. Where there is little width, the middle goes underneath. */
export const ROW =
  "grid grid-cols-[minmax(0,1fr)_4rem_4rem] items-center gap-x-4 gap-y-1.5 @xl:grid-cols-[10.5rem_minmax(0,1fr)_4rem_4rem] @xl:gap-x-5";
export const ROW_MIDDLE = "min-w-0 @max-xl:order-last @max-xl:col-span-3";

/** Settings, as the app's modal lays it out: grouped navigation on the canvas, the pane on the surface. */
export function SettingsShell({ path, nav = true, children }: { path: string[]; nav?: boolean; children: ReactNode }) {
  const current = path[path.length - 1];
  const groups: [string, [string, ReactNode][]][] = [
    [
      "Workspace",
      [
        ["Appearance", <Palette size={16} />],
        ["Desktop", <AppWindow size={16} />],
        ["Terminal", <Terminal size={16} />],
        ["System telemetry", <Activity size={16} />],
        ["Usage", <ChartNoAxesCombined size={16} />],
      ],
    ],
    ["Harnesses", [["Providers", <SquareTerminal size={16} />]]],
    [
      "Control Plane",
      [
        ["Permissions", <ShieldCheck size={16} />],
        ["Built-in MCP", <Boxes size={16} />],
        ["MCP Gateway", <Network size={16} />],
        ["Test Devices", <Smartphone size={16} />],
      ],
    ],
  ];
  return (
    <div className="flex h-full overflow-hidden rounded-xl border border-line-strong bg-surface">
      {nav && (
        <nav className="flex w-66 shrink-0 flex-col border-r border-line bg-canvas px-3 pt-3">
          <p className="mb-2.5 flex h-9 shrink-0 items-center gap-2 rounded-md border border-control bg-raised px-2.5 text-sm text-faint">
            <Search size={15} /> Search settings
          </p>
          {groups.map(([header, items]) => (
            <div key={header} className="mb-2.5">
              <h3 className="px-2 pb-1 text-xs font-medium text-faint">{header}</h3>
              {items.map(([title, icon]) => (
                <div key={title}>
                  <p className={row(title === current)}>
                    <span className="text-faint">{icon}</span>
                    {title}
                  </p>
                  {title === "Providers" && (
                    <div className="ml-4 border-l border-line-strong pl-2">
                      {providers.map(([mark, name]) => (
                        <p key={name} data-hit={`nav-${name}`} className={row(name === current)}>
                          <BrandIcon icon={mark} size={15} />
                          <span className="min-w-0 flex-1 truncate">{name}</span>
                          {name === "Cursor" && <span className="text-xs font-normal text-warn">CLI missing</span>}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </nav>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-12 shrink-0 items-center border-b border-line pr-4 pl-5 phone:pl-4">
          <p className="min-w-0 flex-1 truncate text-sm">
            {["Settings", ...path].map((part, i) => (
              <span key={part} className={i === path.length ? "font-semibold" : "text-soft"}>
                {i > 0 && <span className="font-normal text-soft"> / </span>}
                {part}
              </span>
            ))}
          </p>
          <X size={18} className="text-soft" />
        </div>
        <div className="min-h-0 flex-1 overflow-hidden px-8 pt-6 phone:px-4 phone:pt-5">
          <div className="@container">{children}</div>
        </div>
      </div>
    </div>
  );
}
