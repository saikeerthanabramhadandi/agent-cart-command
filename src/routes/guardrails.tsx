import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, ShieldCheck, ShieldX } from "lucide-react";
import { Meter, Panel, PanelHeader, PageHeader, Tag } from "@/components/primitives";
import { guardrailEvents, guardrails } from "@/lib/mock-data";

export const Route = createFileRoute("/guardrails")({
  head: () => ({
    meta: [
      { title: "Security Guardrails — AgentCart OS" },
      {
        name: "description",
        content:
          "Spend ceilings, merchant verification tiers, delegation TTLs and human-approval thresholds that bound every autonomous agent.",
      },
      { property: "og:title", content: "Security Guardrails — AgentCart OS" },
      {
        property: "og:description",
        content: "Policy ceilings and trust controls that bound autonomous agent spending.",
      },
    ],
  }),
  component: Guardrails,
});

const sevTone = {
  critical: "red",
  high: "amber",
  medium: "blue",
  low: "slate",
} as const;

function Guardrails() {
  const [rules, setRules] = useState(guardrails);
  const enabledCount = rules.filter((r) => r.enabled).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Security Guardrails"
        title="Policy envelope for autonomous spend"
        description="Guardrails are enforced at the protocol layer before any ACP mandate is signed. A blocked action never reaches the merchant."
        action={
          <div className="flex items-center gap-2">
            <Tag tone="emerald" dot>
              {enabledCount}/{rules.length} enforcing
            </Tag>
            <Tag tone="slate">Trust score 98/100</Tag>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { l: "Policy blocks (24h)", v: "1", d: "GR-03 merchant verification" },
          { l: "Escalations pending", v: "1", d: "$5,320.00 awaiting operator" },
          { l: "Wallet burn used", v: "52%", d: "$1,840 of $3,500 daily cap", meter: 52 },
        ].map((s) => (
          <Panel key={s.l} className="p-5">
            <p className="label-xs">{s.l}</p>
            <p className="num mt-3 text-3xl font-semibold">{s.v}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{s.d}</p>
            {s.meter && (
              <div className="mt-4">
                <Meter value={s.meter} tone="amber" />
              </div>
            )}
          </Panel>
        ))}
      </div>

      <Panel>
        <PanelHeader title="Active policies" meta="Toggle enforcement per rule" />
        <ul className="divide-y divide-border/70">
          {rules.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                {r.enabled ? (
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                ) : (
                  <ShieldX className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">{r.name}</p>
                    <Tag tone={sevTone[r.severity]}>{r.severity}</Tag>
                  </div>
                  <p className="num mt-1 text-[11px] text-muted-foreground">
                    {r.id} · {r.scope} · {r.triggers} trigger{r.triggers === 1 ? "" : "s"} in 24h
                  </p>
                </div>
              </div>
              <p className="num text-sm text-foreground">{r.value}</p>
              <button
                role="switch"
                aria-checked={r.enabled}
                aria-label={`Toggle ${r.name}`}
                onClick={() =>
                  setRules((prev) =>
                    prev.map((x) => (x.id === r.id ? { ...x, enabled: !x.enabled } : x)),
                  )
                }
                className={
                  r.enabled
                    ? "relative h-5 w-9 rounded-sm border border-primary/50 bg-primary/25 transition-colors"
                    : "relative h-5 w-9 rounded-sm border border-border bg-secondary transition-colors"
                }
              >
                <span
                  className={
                    r.enabled
                      ? "absolute left-[18px] top-0.5 size-3.5 rounded-sm bg-primary transition-all"
                      : "absolute left-0.5 top-0.5 size-3.5 rounded-sm bg-muted-foreground transition-all"
                  }
                />
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel>
        <PanelHeader title="Enforcement log" meta="Guardrail interventions, last 24 hours" />
        <ul className="divide-y divide-border/70">
          {guardrailEvents.map((e, i) => (
            <li key={i} className="flex gap-3 px-5 py-3.5">
              <AlertTriangle
                className={
                  e.action === "Blocked"
                    ? "mt-0.5 size-4 shrink-0 text-destructive"
                    : e.action === "Escalated"
                      ? "mt-0.5 size-4 shrink-0 text-warning"
                      : "mt-0.5 size-4 shrink-0 text-info"
                }
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="num text-[11px] text-muted-foreground">{e.ts}</span>
                  <Tag tone={e.action === "Blocked" ? "red" : e.action === "Escalated" ? "amber" : "blue"}>
                    {e.action}
                  </Tag>
                  <span className="num text-[11px] text-primary">{e.rule}</span>
                  <span className="text-[11px] text-muted-foreground">{e.agent}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{e.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
