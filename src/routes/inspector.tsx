import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeftRight, CircleCheck, KeyRound, ShieldCheck, TriangleAlert, XCircle } from "lucide-react";
import { Panel, PanelHeader, PageHeader, Tag } from "@/components/primitives";
import { JsonView } from "@/components/json-view";
import { ArchitectureModal } from "@/components/architecture-modal";
import { apiLogs } from "@/lib/mock-data";
import { useStream } from "@/hooks/use-live";

const intentPayload = {
  protocol: "ucp/1.2",
  intent_id: "int_9f2ac41b",
  agent: {
    id: "shopbot-alpha",
    operator: "acme-procurement",
    kya_credential: "kya_ed25519:8fb1…c204",
    model: "gpt-4o-agent",
  },
  intent: {
    action: "procure",
    item: "mechanical keyboard, tenkeyless, hot-swap",
    quantity: 50,
    constraints: {
      max_unit_price_usd: 120,
      max_lead_days: 3,
      currency: "USD",
      require_verified_merchant: true,
    },
  },
  mandate: {
    spend_cap_usd: 2500,
    auto_authorize: true,
    human_in_the_loop: false,
    expires_at: "2026-08-26T00:00:00Z",
    signature: "ed25519:MEQCIF3k…9Qz",
  },
} as const;

const merchantResponse = {
  protocol: "acp/0.9",
  merchant: {
    id: "mrc_keychron_dtc",
    name: "Keychron DTC",
    kya_verified: true,
    trust_score: 96,
  },
  offer: {
    offer_id: "off_5c81de",
    unit_price_usd: 106.4,
    quantity_available: 180,
    lead_days: 2,
    freight_usd: 0,
    expires_in_seconds: 540,
  },
  settlement: {
    rail: "acp.escrow.v0",
    tranches: 3,
    idempotency_key: "ik_int9f2ac41b_01",
    fraud_shield: "pass",
  },
  assertions: {
    price_within_intent_ceiling: true,
    lead_time_within_intent: true,
    spend_within_mandate_cap: true,
  },
} as const;

const securityLog = [
  {
    label: "Bot verification header",
    detail: "Signature-Agent: shopbot-alpha · Web-Bot-Auth accepted by 6/6 merchants",
    state: "pass" as const,
    icon: ShieldCheck,
  },
  {
    label: "Cryptographic signature",
    detail: "ed25519 mandate signature verified against operator key 8fb1…c204",
    state: "pass" as const,
    icon: KeyRound,
  },
  {
    label: "Spending limit assertion",
    detail: "$1,840.00 committed of $2,500.00 cap · 73.6% consumed",
    state: "warn" as const,
    icon: TriangleAlert,
  },
  {
    label: "KYA merchant attestation",
    detail: "NordicSupply.eu credential unresolved — routed to manual review",
    state: "fail" as const,
    icon: XCircle,
  },
  {
    label: "Replay / idempotency guard",
    detail: "0 duplicate intent keys in the last 500 settlement calls",
    state: "pass" as const,
    icon: CircleCheck,
  },
];

export const Route = createFileRoute("/inspector")({
  head: () => ({
    meta: [
      { title: "API Protocol Inspector — AgentCart OS" },
      {
        name: "description",
        content:
          "Inspect every UCP discovery and ACP settlement call your agents make, with payloads, status codes and latency.",
      },
      { property: "og:title", content: "API Protocol Inspector — AgentCart OS" },
      {
        property: "og:description",
        content: "Raw UCP/ACP request logs with payloads, status codes and latency per agent call.",
      },
    ],
  }),
  component: Inspector,
});

type Filter = "ALL" | "UCP" | "ACP";

function Inspector() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [selected, setSelected] = useState(0);
  const stream = useStream(apiLogs, 3600, 8);
  const rows = stream.filter((l) => filter === "ALL" || l.proto === filter);
  const active = rows[Math.min(selected, rows.length - 1)] ?? apiLogs[0]!;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="API Protocol Inspector"
        title="Every call on the wire"
        description="AgentCart OS speaks UCP for merchant discovery and negotiation, and ACP for payment mandates and settlement. Requests stream as agents execute."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <ArchitectureModal />
            <div className="flex rounded-sm border border-border">
              {(["ALL", "UCP", "ACP"] as Filter[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={
                    filter === f
                      ? "num border-r border-border bg-primary/15 px-3 py-1.5 text-xs text-primary last:border-r-0"
                      : "num border-r border-border px-3 py-1.5 text-xs text-muted-foreground last:border-r-0 hover:text-foreground"
                  }
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        }
      />

      {/* Side-by-side payload viewer */}
      <Panel className="overflow-hidden">
        <PanelHeader
          title="Payload diff — intent vs merchant response"
          meta="Buyer agent UCP intent contrasted with the merchant ACP offer schema"
          action={<Tag tone="emerald">assertions satisfied 3/3</Tag>}
        />
        <div className="grid lg:grid-cols-2">
          <div className="border-b border-border lg:border-b-0 lg:border-r">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-secondary/30 px-5 py-2.5">
              <p className="label-xs text-primary">Buyer agent → intent payload</p>
              <Tag tone="emerald">UCP /discover</Tag>
            </div>
            <JsonView value={intentPayload} className="max-h-[420px] px-5 py-4" />
          </div>
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-secondary/30 px-5 py-2.5">
              <p className="label-xs text-info">Merchant → response schema</p>
              <Tag tone="blue">ACP /offer</Tag>
            </div>
            <JsonView value={merchantResponse} className="max-h-[420px] px-5 py-4" />
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-border px-5 py-3 text-[11px] text-muted-foreground">
          <ArrowLeftRight className="size-3.5 text-primary" />
          Offer $106.40/unit clears the $120.00 ceiling · lead 2d within 3d · $5,320 escrow requires
          cap raise before tranche 2
        </div>
      </Panel>

      {/* Security & policy log */}
      <Panel>
        <PanelHeader
          title="Security & policy log"
          meta="Header, signature and mandate assertions evaluated per call"
          action={<Tag tone="amber">1 manual review</Tag>}
        />
        <ul className="divide-y divide-border/70">
          {securityLog.map((s) => (
            <li key={s.label} className="flex items-start gap-3 px-5 py-3.5">
              <span
                className={
                  s.state === "pass"
                    ? "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-sm border border-primary/40 bg-primary/12"
                    : s.state === "warn"
                      ? "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-sm border border-warning/40 bg-warning/12"
                      : "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-sm border border-destructive/40 bg-destructive/12"
                }
              >
                <s.icon
                  className={
                    s.state === "pass"
                      ? "size-3.5 text-primary"
                      : s.state === "warn"
                        ? "size-3.5 text-warning"
                        : "size-3.5 text-destructive"
                  }
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm">{s.label}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{s.detail}</p>
              </div>
              <Tag tone={s.state === "pass" ? "emerald" : s.state === "warn" ? "amber" : "red"}>
                {s.state === "pass" ? "verified" : s.state === "warn" ? "near limit" : "blocked"}
              </Tag>
            </li>
          ))}
        </ul>
      </Panel>


      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel className="overflow-hidden">
          <PanelHeader
            title="Request log"
            meta={`${rows.length} calls in buffer`}
            action={<Tag tone="emerald" dot>streaming</Tag>}
          />
          <div className="max-h-[560px] overflow-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="sticky top-0 bg-surface/95 backdrop-blur">
                <tr className="border-b border-border text-[10px] uppercase tracking-widest text-muted-foreground">
                  <th className="px-5 py-2.5 font-medium">Time</th>
                  <th className="px-2 py-2.5 font-medium">Proto</th>
                  <th className="px-2 py-2.5 font-medium">Method</th>
                  <th className="px-2 py-2.5 font-medium">Endpoint</th>
                  <th className="px-2 py-2.5 text-right font-medium">Status</th>
                  <th className="px-5 py-2.5 text-right font-medium">Latency</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((log, i) => (
                  <tr
                    key={`${log.ts}-${i}`}
                    onClick={() => setSelected(i)}
                    className={
                      i === selected
                        ? "stream-in cursor-pointer border-b border-border/70 bg-primary/10"
                        : "stream-in cursor-pointer border-b border-border/70 hover:bg-secondary/40"
                    }
                  >
                    <td className="num px-5 py-2.5 text-muted-foreground">{log.ts}</td>
                    <td className="px-2 py-2.5">
                      <Tag tone={log.proto === "ACP" ? "blue" : "emerald"}>{log.proto}</Tag>
                    </td>
                    <td className="num px-2 py-2.5">{log.method}</td>
                    <td className="num max-w-[260px] truncate px-2 py-2.5">{log.path}</td>
                    <td
                      className={
                        log.status >= 400
                          ? "num px-2 py-2.5 text-right text-destructive"
                          : "num px-2 py-2.5 text-right text-primary"
                      }
                    >
                      {log.status}
                    </td>
                    <td className="num px-5 py-2.5 text-right text-muted-foreground">{log.ms}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel>
            <PanelHeader title="Request detail" meta={`${active.proto} · ${active.agent}`} />
            <dl className="divide-y divide-border/70 text-xs">
              {[
                ["Endpoint", `${active.method} ${active.path}`],
                ["Status", `${active.status}`],
                ["Latency", `${active.ms} ms`],
                ["Agent", active.agent],
                ["Timestamp", active.ts],
                ["Idempotency-Key", `ik_${active.ts.replace(/[:.]/g, "")}`],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 px-5 py-2.5">
                  <dt className="label-xs">{k}</dt>
                  <dd className="num truncate text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel>
            <PanelHeader title="Payload" meta="application/json" />
            <pre className="num overflow-auto px-5 py-4 text-[11px] leading-relaxed text-primary">
              {JSON.stringify(JSON.parse(active.body), null, 2)}
            </pre>
          </Panel>

          <Panel className="p-5">
            <p className="label-xs">Protocol handshake</p>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center justify-between">
                <span>UCP discovery</span>
                <Tag tone="emerald">v1.2 · negotiated</Tag>
              </li>
              <li className="flex items-center justify-between">
                <span>ACP settlement</span>
                <Tag tone="blue">v0.9 · sandbox</Tag>
              </li>
              <li className="flex items-center justify-between">
                <span>Signature suite</span>
                <span className="num">ed25519</span>
              </li>
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
