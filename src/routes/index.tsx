import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Bot, CircleCheck, Loader2, Radio, ShieldCheck } from "lucide-react";
import { Meter, Panel, PanelHeader, PageHeader, Sparkline, Tag } from "@/components/primitives";
import { AgentReasoningPanel } from "@/components/agent-reasoning-panel";
import {
  activeAgent,
  apiLogs,
  formatUsd,
  inventory,
  metrics,
  negotiations,
  settlementSeries,
} from "@/lib/mock-data";
import { useDriftingNumber, useStream, useTick } from "@/hooks/use-live";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AgentCart OS — Agentic Commerce Control Plane" },
      {
        name: "description",
        content:
          "Monitor autonomous shopping agents, live negotiations, UCP/ACP settlements and safety guardrails from one dark-mode control plane.",
      },
      { property: "og:title", content: "AgentCart OS — Agentic Commerce Control Plane" },
      {
        property: "og:description",
        content:
          "Autonomous procurement agents, micro-transaction settlement and negotiation yield in real time.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const tick = useTick(2600);
  const settled = useDriftingNumber(1840, 26, 2600);
  const bestPrice = 106.4 - (tick % 5) * 0.35;
  const logStream = useStream(apiLogs, 3400, 5);
  const progress = Math.min(96, 62 + (tick % 8) * 3);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Dashboard Overview"
        title="Autonomous commerce, under supervision"
        description="Four delegated agents are transacting on your behalf across UCP discovery and ACP settlement rails. Every mandate is bounded by wallet and guardrail policy."
        action={
          <Link
            to="/negotiations"
            className="inline-flex items-center gap-2 rounded-sm border border-primary/45 bg-primary/12 px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
          >
            <Radio className="size-3.5" /> Watch live negotiations
          </Link>
        }
      />

      {/* Active agent */}
      <Panel glow className="overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-9 items-center justify-center rounded-sm border border-primary/40 bg-primary/12">
              <Bot className="size-4.5 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold tracking-tight">{activeAgent.name}</h2>
                <Tag tone="emerald" dot>
                  Executing
                </Tag>
                <span className="num text-[11px] text-muted-foreground">{activeAgent.model}</span>
              </div>
              <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
                Autonomous intent:{" "}
                <span className="text-foreground">{activeAgent.intent}</span>
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="label-xs">Best unit price</p>
            <p className="num mt-1 text-xl font-semibold text-primary">
              {formatUsd(bestPrice)}
            </p>
            <p className="text-[11px] text-muted-foreground">ceiling $120.00 / unit</p>
          </div>
        </div>

        <div className="grid gap-0 lg:grid-cols-[1.15fr_1fr]">
          <div className="space-y-5 p-5">
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  Step {activeAgent.step} of {activeAgent.totalSteps} · counter-offer round 2
                </span>
                <span className="num text-primary">{progress}%</span>
              </div>
              <div className="mt-2">
                <Meter value={progress} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { l: "Merchants scanned", v: activeAgent.merchantsScanned + (tick % 4) },
                { l: "Offers received", v: activeAgent.offersReceived },
                { l: "Committed", v: formatUsd(activeAgent.committed, false) },
              ].map((s) => (
                <div key={s.l} className="rounded-sm border border-border bg-secondary/40 p-3">
                  <p className="label-xs">{s.l}</p>
                  <p className="num mt-1.5 text-lg font-semibold">{s.v}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="label-xs">Bound guardrails</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {activeAgent.guardrails.map((g) => (
                  <Tag key={g} tone="slate">
                    <ShieldCheck className="size-3" /> {g}
                  </Tag>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-border p-5 lg:border-l lg:border-t-0">
            <p className="label-xs">Execution trace</p>
            <ol className="mt-3 space-y-3">
              {activeAgent.timeline.map((step, i) => {
                const current = !step.done && activeAgent.timeline[i - 1]?.done;
                return (
                  <li key={step.label} className="flex gap-3">
                    <div className="mt-0.5">
                      {step.done ? (
                        <CircleCheck className="size-4 text-primary" />
                      ) : current ? (
                        <Loader2 className="size-4 animate-spin text-warning" />
                      ) : (
                        <span className="block size-4 rounded-full border border-border-strong" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p
                        className={
                          step.done || current
                            ? "text-sm text-foreground"
                            : "text-sm text-muted-foreground"
                        }
                      >
                        {step.label}
                      </p>
                      <p className="num truncate text-[11px] text-muted-foreground">{step.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </Panel>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((m) => {
          const value =
            m.kind === "usd"
              ? formatUsd(m.label.startsWith("Micro") ? settled : m.value, false)
              : m.kind === "pct"
                ? `+${m.value}%`
                : m.kind === "score"
                  ? `${m.value}/100`
                  : m.value;
          return (
            <Panel key={m.label} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="label-xs">{m.label}</p>
                {m.trend === "up" && <ArrowUpRight className="size-3.5 text-primary" />}
              </div>
              <p className="num mt-3 text-3xl font-semibold tracking-tight">{value}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{m.delta}</p>
              {m.kind === "usd" && <Sparkline data={settlementSeries} className="mt-3" />}
              {m.kind === "score" && (
                <div className="mt-4">
                  <Meter value={m.value} />
                </div>
              )}
              {m.kind === "pct" && (
                <div className="mt-4">
                  <Meter value={m.value * 5} tone="emerald" />
                </div>
              )}
              {m.kind === "int" && (
                <div className="mt-4 flex gap-1">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className={
                        i < 4 ? "h-1 flex-1 rounded-sm bg-primary" : "h-1 flex-1 rounded-sm bg-secondary"
                      }
                    />
                  ))}
                </div>
              )}
            </Panel>
          );
        })}
      </div>

      <AgentReasoningPanel />

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        {/* Inventory */}
        <Panel>
          <PanelHeader
            title="Negotiated inventory"
            meta="Live catalog snapshot from UCP /discover"
            action={<Tag tone="emerald">6 SKUs</Tag>}
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-[11px] uppercase tracking-widest text-muted-foreground">
                  <th className="px-5 py-2.5 font-medium">SKU / Item</th>
                  <th className="px-3 py-2.5 font-medium">Merchant</th>
                  <th className="px-3 py-2.5 text-right font-medium">List</th>
                  <th className="px-3 py-2.5 text-right font-medium">Agent</th>
                  <th className="px-3 py-2.5 text-right font-medium">Stock</th>
                  <th className="px-5 py-2.5 font-medium">Lead</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((row) => (
                  <tr key={row.sku} className="border-b border-border/70 last:border-0 hover:bg-secondary/35">
                    <td className="px-5 py-3">
                      <p className="whitespace-nowrap font-medium">{row.title}</p>
                      <p className="num text-[11px] text-muted-foreground">{row.sku}</p>
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-muted-foreground">{row.merchant}</span>
                      {!row.verified && (
                        <Tag tone="amber" className="ml-2">
                          unverified
                        </Tag>
                      )}
                    </td>
                    <td className="num px-3 py-3 text-right text-muted-foreground line-through">
                      {formatUsd(row.listPrice)}
                    </td>
                    <td className="num px-3 py-3 text-right font-semibold text-primary">
                      {formatUsd(row.agentPrice)}
                    </td>
                    <td className="num px-3 py-3 text-right">{row.stock}</td>
                    <td className="px-5 py-3 text-muted-foreground">{row.lead}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-4">
          {/* Live API stream */}
          <Panel>
            <PanelHeader
              title="Protocol stream"
              meta="UCP / ACP calls as they settle"
              action={
                <Link to="/inspector" className="text-xs text-primary hover:underline">
                  Inspect →
                </Link>
              }
            />
            <ul className="max-h-64 divide-y divide-border/70 overflow-hidden">
              {logStream.slice(0, 6).map((log, i) => (
                <li key={`${log.ts}-${i}`} className="stream-in flex items-center gap-3 px-5 py-2.5 text-xs">
                  <Tag tone={log.proto === "ACP" ? "blue" : "emerald"}>{log.proto}</Tag>
                  <span className="num shrink-0 text-muted-foreground">{log.method}</span>
                  <span className="num min-w-0 flex-1 truncate">{log.path}</span>
                  <span
                    className={
                      log.status >= 400
                        ? "num text-destructive"
                        : "num text-primary"
                    }
                  >
                    {log.status}
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          {/* Negotiation summary */}
          <Panel>
            <PanelHeader title="Open negotiations" meta="3 sessions across 3 merchants" />
            <ul className="divide-y divide-border/70">
              {negotiations.map((n) => (
                <li key={n.id} className="px-5 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="num text-xs text-muted-foreground">{n.id}</p>
                    <Tag
                      tone={
                        n.status === "accepted" ? "emerald" : n.status === "stalled" ? "red" : "amber"
                      }
                      dot={n.status === "counter-offer"}
                    >
                      {n.status}
                    </Tag>
                  </div>
                  <p className="mt-1 truncate text-sm">{n.item}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {n.agent} ↔ {n.merchant} · round {n.round} · yield{" "}
                    <span className="text-primary">+{n.yield}%</span>
                  </p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
