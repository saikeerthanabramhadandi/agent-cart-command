import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Handshake, Send } from "lucide-react";
import { Meter, Panel, PanelHeader, PageHeader, Tag } from "@/components/primitives";
import { formatUsd, negotiations } from "@/lib/mock-data";
import { useTick } from "@/hooks/use-live";

export const Route = createFileRoute("/negotiations")({
  head: () => ({
    meta: [
      { title: "Live Negotiations — AgentCart OS" },
      {
        name: "description",
        content:
          "Watch agent-to-merchant price negotiation rounds stream in real time, with yield tracking against every budget guardrail.",
      },
      { property: "og:title", content: "Live Negotiations — AgentCart OS" },
      {
        property: "og:description",
        content: "Agent-to-merchant counter-offer rounds, streaming live with yield per session.",
      },
    ],
  }),
  component: Negotiations,
});

const statusTone = {
  "counter-offer": "amber",
  accepted: "emerald",
  stalled: "red",
} as const;

function Negotiations() {
  const [selectedId, setSelectedId] = useState(negotiations[0]!.id);
  const tick = useTick(3000);
  const selected = negotiations.find((n) => n.id === selectedId)!;
  const visible =
    selected.status === "accepted"
      ? selected.log
      : selected.log.slice(0, Math.min(selected.log.length, 3 + (tick % (selected.log.length - 2))));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live Negotiations"
        title="Counter-offer rounds in flight"
        description="Agents negotiate autonomously over UCP. Each round is bounded by the mandate ceiling; anything outside policy escalates to a human operator."
      />

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <Panel className="overflow-hidden">
          <PanelHeader title="Sessions" meta="3 active merchants" />
          <ul className="divide-y divide-border/70">
            {negotiations.map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => setSelectedId(n.id)}
                  className={
                    n.id === selectedId
                      ? "w-full border-l-2 border-primary bg-primary/10 px-5 py-3.5 text-left"
                      : "w-full border-l-2 border-transparent px-5 py-3.5 text-left transition-colors hover:bg-secondary/40"
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="num text-xs text-muted-foreground">{n.id}</span>
                    <Tag tone={statusTone[n.status]} dot={n.status === "counter-offer"}>
                      {n.status}
                    </Tag>
                  </div>
                  <p className="mt-1.5 truncate text-sm font-medium">{n.item}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {n.agent} ↔ {n.merchant}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <div className="space-y-4">
          <Panel glow className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Handshake className="size-4 text-primary" />
                  <h2 className="text-base font-semibold tracking-tight">{selected.item}</h2>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {selected.agent} negotiating with {selected.merchant} · round {selected.round}
                </p>
              </div>
              <div className="text-right">
                <p className="label-xs">Current offer</p>
                <p className="num mt-1 text-xl font-semibold text-primary">
                  {formatUsd(selected.current)}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  target {formatUsd(selected.target)}
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Yield vs list price</span>
                <span className="num text-primary">+{selected.yield}%</span>
              </div>
              <Meter value={selected.yield * 5} tone={selected.status === "stalled" ? "red" : "emerald"} />
            </div>
          </Panel>

          <Panel>
            <PanelHeader
              title="Negotiation transcript"
              meta="Streaming over UCP session channel"
              action={<Tag tone="emerald" dot>live</Tag>}
            />
            <ul className="space-y-3 p-5">
              {visible.map((m, i) => (
                <li
                  key={`${selected.id}-${i}`}
                  className={m.from === "agent" ? "stream-in flex justify-start" : "stream-in flex justify-end"}
                >
                  <div
                    className={
                      m.from === "agent"
                        ? "max-w-[80%] rounded-sm border border-primary/35 bg-primary/10 px-3.5 py-2.5"
                        : "max-w-[80%] rounded-sm border border-border bg-secondary/50 px-3.5 py-2.5"
                    }
                  >
                    <div className="flex items-center gap-2">
                      <span className="label-xs">{m.from === "agent" ? selected.agent : selected.merchant}</span>
                      <span className="num text-[10px] text-muted-foreground">{m.t}</span>
                    </div>
                    <p className="mt-1 text-sm">{m.text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 border-t border-border px-5 py-3">
              <input
                placeholder="Inject operator instruction…"
                className="num h-9 flex-1 rounded-sm border border-input bg-secondary/40 px-3 text-xs outline-none placeholder:text-muted-foreground focus:border-primary/50"
              />
              <button className="inline-flex items-center gap-1.5 rounded-sm border border-primary/45 bg-primary/12 px-3 py-2 text-xs font-medium text-primary hover:bg-primary/20">
                <Send className="size-3.5" /> Send
              </button>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
