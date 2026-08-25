import { createFileRoute } from "@tanstack/react-router";
import { Bot, KeyRound, Pause, Play } from "lucide-react";
import { Meter, Panel, PanelHeader, PageHeader, Tag } from "@/components/primitives";
import { agents, formatUsd } from "@/lib/mock-data";
import { useTick } from "@/hooks/use-live";

export const Route = createFileRoute("/delegations")({
  head: () => ({
    meta: [
      { title: "Agent Delegations — AgentCart OS" },
      {
        name: "description",
        content:
          "Issue, scope and revoke autonomous purchasing mandates. Every delegation carries a budget ceiling, protocol scope and TTL.",
      },
      { property: "og:title", content: "Agent Delegations — AgentCart OS" },
      {
        property: "og:description",
        content: "Budget ceilings, protocol scopes and TTLs for every autonomous purchasing mandate.",
      },
    ],
  }),
  component: Delegations,
});

const statusTone = {
  negotiating: "amber",
  settling: "emerald",
  scanning: "blue",
  paused: "slate",
} as const;

function Delegations() {
  const tick = useTick(2800);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Agent Delegations"
        title="Mandates issued to autonomous buyers"
        description="Each delegation is a signed UCP mandate binding an agent to a budget, a merchant tier and an expiry. Revoking a mandate halts execution mid-negotiation."
        action={
          <button className="inline-flex items-center gap-2 rounded-sm border border-primary/45 bg-primary/12 px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/20">
            <KeyRound className="size-3.5" /> Issue new mandate
          </button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {agents.map((a, i) => {
          const spent = a.status === "paused" ? a.spent : a.spent + ((tick * (i + 3)) % 40);
          const pct = (spent / a.budget) * 100;
          return (
            <Panel key={a.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex size-8 items-center justify-center rounded-sm border border-border-strong bg-secondary/60">
                    <Bot className="size-4 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold">{a.name}</h2>
                      <Tag tone={statusTone[a.status]} dot={a.status !== "paused"}>
                        {a.status}
                      </Tag>
                    </div>
                    <p className="num mt-1 text-[11px] text-muted-foreground">
                      {a.id} · {a.protocol}
                    </p>
                  </div>
                </div>
                <button
                  className="rounded-sm border border-border px-2 py-1.5 text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
                  aria-label={a.status === "paused" ? "Resume agent" : "Pause agent"}
                >
                  {a.status === "paused" ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
                </button>
              </div>

              <p className="mt-4 text-sm text-muted-foreground">
                Scope: <span className="text-foreground">{a.scope}</span>
              </p>

              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Budget consumed</span>
                  <span className="num">
                    {formatUsd(spent, false)} / {formatUsd(a.budget, false)}
                  </span>
                </div>
                <Meter value={pct} tone={pct > 90 ? "red" : pct > 70 ? "amber" : "emerald"} />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 text-xs">
                <div>
                  <p className="label-xs">Delegated by</p>
                  <p className="num mt-1">{a.delegatedBy}</p>
                </div>
                <div>
                  <p className="label-xs">TTL</p>
                  <p className={a.expires === "revoked" ? "num mt-1 text-destructive" : "num mt-1"}>
                    {a.expires}
                  </p>
                </div>
              </div>
            </Panel>
          );
        })}
      </div>

      <Panel>
        <PanelHeader title="Mandate ledger" meta="Signed delegation records, newest first" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[11px] uppercase tracking-widest text-muted-foreground">
                <th className="px-5 py-2.5 font-medium">Agent</th>
                <th className="px-3 py-2.5 font-medium">Mandate hash</th>
                <th className="px-3 py-2.5 font-medium">Protocol</th>
                <th className="px-3 py-2.5 text-right font-medium">Ceiling</th>
                <th className="px-5 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((a, i) => (
                <tr key={a.id} className="border-b border-border/70 last:border-0 hover:bg-secondary/35">
                  <td className="px-5 py-3 font-medium">{a.name}</td>
                  <td className="num px-3 py-3 text-muted-foreground">
                    0x{(0x8f21c4de + i * 7331).toString(16)}…{(i * 91 + 13).toString(16)}f
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">{a.protocol}</td>
                  <td className="num px-3 py-3 text-right">{formatUsd(a.budget, false)}</td>
                  <td className="px-5 py-3">
                    <Tag tone={statusTone[a.status]}>{a.status === "paused" ? "revoked" : "active"}</Tag>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
