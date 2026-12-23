import type { ReactNode } from "react";
import { ChevronDown, Download, ExternalLink, Info, RefreshCw } from "lucide-react";
import { BrandIcon, type IconKey } from "../components/Brand";
import { ROW, ROW_MIDDLE, SECTION, SettingsShell } from "./Settings";

// ---------- Limits ----------

interface Limit {
  name: string;
  /** Percent left. Left out when the provider doesn't say. */
  left?: number;
  reset: string;
}
const limits: { icon: IconKey; name: string; rows: Limit[] }[] = [
  {
    icon: "antigravity",
    name: "Google Antigravity",
    rows: [
      { name: "Gemini 5-hour", left: 100, reset: "4h 53m" },
      { name: "Gemini weekly", left: 14, reset: "3d 14h" },
    ],
  },
  { icon: "grok", name: "Grok Build", rows: [{ name: "Weekly", reset: "18h 17m" }] },
  {
    icon: "claude",
    name: "Claude",
    rows: [
      { name: "5-hour", left: 72, reset: "2h 14m" },
      { name: "Weekly", left: 58, reset: "3d 6h" },
    ],
  },
  {
    icon: "codex",
    name: "Codex",
    rows: [
      { name: "5-hour", left: 81, reset: "3h 40m" },
      { name: "Weekly", left: 64, reset: "4d 2h" },
    ],
  },
];

const Bar = ({ part, low }: { part: number; low?: boolean }) => (
  <div className="allowance-track h-1.5 overflow-hidden rounded-full">
    <div className="allowance-fill h-full rounded-full" data-tone={low ? "low" : undefined} style={{ width: `${part}%`, minWidth: 3 }} />
  </div>
);

function Limits() {
  return (
    <>
      <div className={`${SECTION} pb-2 text-xs text-faint`}>
        <div className={`${ROW} @3xl:col-start-2`}>
          <span className="@xl:col-span-2" />
          <span className="text-right">Left</span>
          <span className="text-right">Resets in</span>
        </div>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {limits.map((p) => (
          <section key={p.name} className={`${SECTION} py-5 phone:py-3.5`}>
            <h3 className="flex items-center gap-2 self-start text-sm font-semibold">
              <BrandIcon icon={p.icon} size={16} /> {p.name}
            </h3>
            <ul className="space-y-3">
              {p.rows.map((l) => {
                const low = l.left !== undefined && l.left < 20;
                return (
                  <li key={l.name} className={`${ROW} text-sm tabular-nums`}>
                    <span className="text-soft">{l.name}</span>
                    <div className={ROW_MIDDLE}>
                      {l.left !== undefined ? (
                        <Bar part={l.left} low={low} />
                      ) : (
                        <span className="flex flex-wrap gap-x-3 text-xs text-faint">
                          Doesn't report what's left.
                          <span className="flex items-center gap-1 text-soft">
                            Open usage page <ExternalLink size={11} />
                          </span>
                        </span>
                      )}
                    </div>
                    <span className={`text-right font-medium ${low ? "text-warn" : ""}`}>{l.left !== undefined && `${l.left}%`}</span>
                    <span className="text-right text-faint">{l.reset}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <p className="pt-4 text-xs text-faint">Limits cover your whole account, including use outside Taverly.</p>
    </>
  );
}

// ---------- Tokens and cost ----------

/** `rate` is a sample blended price in dollars for a million tokens. */
const series = [
  { name: "Claude", color: "var(--series-claude)", rate: 0.42 },
  { name: "Codex", color: "var(--series-codex)", rate: 0.36 },
  { name: "Grok Build", color: "var(--series-grok)", rate: 0.3 },
];
/** Millions of tokens a day for each of `series`, ending on 20 December. Every figure is added up from these. */
const days: [number, number, number][] = [
  [5.6, 1.3, 0], [11.9, 0, 0.6], [7.1, 0, 0], [0, 0, 0], [0, 0, 0], [9.8, 0, 0], [3.2, 2.1, 0], [0.4, 0, 0], [6.7, 0, 0], [5.1, 2.2, 0],
  [0.3, 0, 0], [5.8, 0, 0.5], [0, 0, 0], [0, 0, 0], [3.4, 1.6, 0], [8.5, 1.8, 0], [9.2, 0, 0.7], [0.6, 0, 0], [2.4, 3, 0], [0, 0, 0],
  [6.4, 0, 0], [0, 0, 0], [4.1, 1.2, 0], [12.4, 0, 0], [0, 0, 0.3], [2.7, 0, 0], [6.9, 0, 0.6], [8.7, 3.6, 0], [4.8, 1.4, 0], [3.6, 0.9, 0.4],
];
const dates = days.map((_, i) => (i < 10 ? `Nov ${i + 21}` : `Dec ${i - 9}`));
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
const tokensBy = series.map((_, k) => sum(days.map((d) => d[k])));
const tokens = sum(tokensBy);
const usd = (n: number) => `$${n.toFixed(2)}`;
const millions = (n: number) => (n < 100 ? `${n.toFixed(1)}M` : `${Math.round(n)}M`);

const mix: [string, number][] = [
  ["Uncached input", 0.04],
  ["Cache read", 0.88],
  ["Cache write", 0.05],
  ["Output", 0.03],
];

const TOP = 8;
const LEFT = 46;

/** Stacked bars by provider, one for each day, exactly as counted. */
function Chart({ cost, width }: { cost: boolean; width: number }) {
  const phone = width < 500;
  const plot = phone ? 150 : 176;
  const ticks = cost ? [0, 2, 4, 6] : [0, 5, 10, 15];
  const top = ticks[3];
  const y = (v: number) => TOP + plot - (v / top) * plot;
  const slot = (width - LEFT) / days.length;
  const bar = Math.min(20, slot * 0.72);
  const every = phone ? 7 : 3;
  const newest = days.length - 1;
  return (
    <svg width={width} height={TOP + plot + 24} className="mt-4 block text-[11px] tabular-nums">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={LEFT} x2={width} y1={y(t)} y2={y(t)} stroke={t ? "var(--chart-grid)" : "var(--chart-axis)"} />
          <text x={LEFT - 8} y={y(t) + 4} textAnchor="end" fill="var(--faint)">
            {cost ? `$${t}` : t ? `${t}M` : 0}
          </text>
        </g>
      ))}
      {days.map((day, i) => {
        const x = LEFT + slot * (i + 0.5) - bar / 2;
        const last = day.reduce((found, v, k) => (v ? k : found), -1);
        let base = 0;
        return (
          <g key={dates[i]}>
            {day.map((count, k) => {
              if (!count) return null;
              const bottom = y(base) - (base ? 2 : 0);
              base += cost ? count * series[k].rate : count;
              const h = Math.max(1, bottom - y(base));
              const r = k === last ? Math.min(3, h) : 0;
              const t = bottom - h;
              return (
                <path
                  key={k}
                  fill={series[k].color}
                  d={`M${x} ${bottom}V${t + r}Q${x} ${t} ${x + r} ${t}H${x + bar - r}Q${x + bar} ${t} ${x + bar} ${t + r}V${bottom}Z`}
                />
              );
            })}
            {(newest - i) % every === 0 && (
              <text
                x={i === newest ? width : LEFT + slot * (i + 0.5)}
                y={TOP + plot + 18}
                textAnchor={i === newest ? "end" : "middle"}
                fill="var(--faint)"
              >
                {dates[i]}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Analytics({ cost, width }: { cost: boolean; width: number }) {
  return (
    <div className="space-y-6">
      <section>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm text-soft">
              {cost ? "Estimated API cost" : "Tokens processed"} <Info size={13} className="text-faint" />
            </h3>
            <p className="mt-1 text-[2.5rem] leading-none font-semibold tracking-[-0.025em]">
              {cost ? usd(sum(tokensBy.map((t, k) => t * series[k].rate))) : millions(tokens)}
            </p>
            <p className="mt-2 text-sm text-faint">
              {cost ? "In the last 30 days. An estimate, not a bill." : "In the last 30 days, across 38 sessions"}
            </p>
          </div>
          <p className="flex gap-4 text-xs text-soft">
            {series.map((s) => (
              <span key={s.name} className="flex items-center gap-1.5">
                <i className="size-2.5 rounded-[2px]" style={{ background: s.color }} /> {s.name}
              </span>
            ))}
          </p>
        </div>
        <Chart cost={cost} width={width} />
      </section>
      {cost ? (
        <section className={`${SECTION} border-y border-line py-5`}>
          <h3 className="text-sm font-semibold">Not in the estimate</h3>
          <dl className="space-y-3 text-sm">
            {[
              ["Cache savings", "Estimated, against sending the same input uncached.", "$145.10"],
              ["Subscriptions", "Paid by plan, not by token.", "Claude, Codex"],
            ].map(([name, note, value]) => (
              <div
                key={name}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-5 @xl:grid-cols-[10.5rem_minmax(0,1fr)_auto]"
              >
                <dt className="text-soft">{name}</dt>
                <dd className="text-xs text-faint @max-xl:order-last @max-xl:col-span-2">{note}</dd>
                <dd className="font-medium tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : (
        <section className={`${SECTION} border-y border-line py-5`}>
          <h3 className="text-sm font-semibold">Token mix</h3>
          <ul className="space-y-3">
            {mix.map(([name, part]) => (
              <li key={name} className={`${ROW} text-sm tabular-nums`}>
                <span className="text-soft">{name}</span>
                <div className={ROW_MIDDLE}>
                  <Bar part={part * 100} />
                </div>
                <span className="text-right font-medium">{millions(tokens * part)}</span>
                <span className="text-right text-faint">{Math.round(part * 100)}%</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// ---------- The page ----------

const Choice = ({ options, value, hit }: { options: string[]; value: string; hit?: boolean }): ReactNode => (
  <span className="flex rounded-lg border border-line-strong bg-inset p-0.5 text-sm phone:text-[13px]">
    {options.map((o) => (
      <span
        key={o}
        data-hit={hit ? `view-${o}` : undefined}
        className={`rounded-md px-2.5 py-0.5 phone:px-2 ${hit ? "capitalize" : ""} ${o === value ? "bg-selected font-medium text-ink shadow-[0_0_0_1px_var(--line-strong)]" : "text-soft"}`}
      >
        {o}
      </span>
    ))}
  </span>
);

export function Usage({ view, compact, width }: { view: string; compact: boolean; width: number }) {
  const onLimits = view === "limits";
  return (
    <SettingsShell path={["Usage"]} nav={!compact}>
      <header className="-mx-8 mb-6 space-y-3 border-b border-line px-8 pb-3.5 phone:-mx-4 phone:mb-4 phone:px-4">
        <div className="flex items-center gap-4 phone:gap-3">
          <h2 className="heading text-xl">Usage</h2>
          <Choice options={["limits", "tokens", "cost"]} value={view} hit />
          <div className="ml-auto flex items-center gap-2">
            <span className="mr-1 text-xs text-faint phone:hidden">Updated just now</span>
            {!onLimits && !compact && (
              <span className="flex items-center gap-1.5 px-2 text-sm font-medium text-soft">
                <Download size={14} /> Export
              </span>
            )}
            <span className="flex h-8 items-center gap-1.5 rounded-md border border-line-strong bg-raised px-3 text-sm font-medium phone:px-2">
              <RefreshCw size={14} /> <span className="phone:hidden">Refresh</span>
            </span>
          </div>
        </div>
        {!onLimits && (
          <div className="flex items-center gap-5 text-[13px] text-soft">
            {["All providers", "All projects", "All models", "Direct and subagents"].slice(0, compact ? 2 : 4).map((name, i) => (
              <span key={name} className={`flex items-center gap-1.5 whitespace-nowrap ${i ? "phone:hidden" : ""}`}>
                {name} <ChevronDown size={13} className="text-faint" />
              </span>
            ))}
            <span className="ml-auto">
              <Choice options={["24h", "7d", "30d", "90d", "All"]} value="30d" />
            </span>
          </div>
        )}
      </header>
      {onLimits ? <Limits /> : <Analytics cost={view === "cost"} width={width} />}
    </SettingsShell>
  );
}
