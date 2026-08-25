import { useCallback, useEffect, useRef, useState } from "react";
import { CircleCheck, Loader2, Rocket, ShieldAlert, Terminal, TriangleAlert } from "lucide-react";
import { Panel, PanelHeader, Meter, Tag } from "@/components/primitives";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { formatUsd } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

type StepState = "queued" | "running" | "done";

const STEPS = [
  {
    label: "Querying Merchant APIs",
    code: "UCP /discover",
    lines: [
      "GET /ucp/v1/discover?category=mechanical-keyboards&qty=50",
      "→ 14 merchant endpoints resolved · 6 UCP-native",
      "→ 41 offers ingested · median $128.40/unit",
      "filter: unit_price <= 120.00 && lead_days <= 3",
    ],
  },
  {
    label: "Know-Your-Agent (KYA) Verification",
    code: "ACP /kya",
    lines: [
      "POST /acp/v1/kya/attest · agent_id=shopbot-alpha",
      "→ mandate signature verified (ed25519)",
      "→ 5/6 merchants accepted agent credential",
      "warn: NordicSupply.eu requires manual KYA review",
    ],
  },
  {
    label: "Automated Price & Volume Bargaining",
    code: "ACP /negotiate",
    lines: [
      "OFFER 50u @ $118.00 → COUNTER $109.80",
      "bundle leverage: +2 SKU · freight consolidated",
      "COUNTER 50u @ $106.40 · lead 2d — ACCEPTED",
      "→ negotiation yield +14.2% vs list",
    ],
  },
  {
    label: "Executing Authorized Auto-Checkout",
    code: "ACP /settle",
    lines: [
      "POST /acp/v1/intents/authorize · cap check OK",
      "escrow hold $5,320.00 · fraud shield PASS",
      "→ settlement 3 tranches · 218ms avg",
      "order KEY-50X-9F2 confirmed · ETA 2 days",
    ],
  },
] as const;

export function AgentReasoningPanel() {
  const [cap, setCap] = useState(2500);
  const [autoAuthorize, setAutoAuthorize] = useState(true);
  const [humanLoop, setHumanLoop] = useState(false);
  const [fraudShield, setFraudShield] = useState(true);

  const [active, setActive] = useState(3);
  const [visibleLines, setVisibleLines] = useState(2);
  const [deploying, setDeploying] = useState(false);
  const [deployCount, setDeployCount] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // ambient idle streaming of the current step's trace
  useEffect(() => {
    if (deploying) return;
    const id = setInterval(() => {
      setVisibleLines((n) => (n >= (STEPS[active]?.lines.length ?? 1) ? 1 : n + 1));
    }, 2200);
    return () => clearInterval(id);
  }, [deploying, active]);

  const deploy = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setDeploying(true);
    setActive(0);
    setVisibleLines(1);

    const stepMs = 1500;
    STEPS.forEach((step, i) => {
      step.lines.forEach((_, li) => {
        timers.current.push(
          setTimeout(
            () => {
              setActive(i);
              setVisibleLines(li + 1);
            },
            i * stepMs + (li * stepMs) / step.lines.length,
          ),
        );
      });
    });
    timers.current.push(
      setTimeout(() => {
        setActive(STEPS.length);
        setDeploying(false);
        setDeployCount((c) => c + 1);
      }, STEPS.length * stepMs),
    );
  }, []);

  const stateOf = (i: number): StepState =>
    i < active ? "done" : i === active ? "running" : "queued";

  const step = STEPS[Math.min(active, STEPS.length - 1)] ?? STEPS[0];
  const allDone = active >= STEPS.length;
  const progress = allDone ? 100 : ((active + visibleLines / step.lines.length) / STEPS.length) * 100;

  return (
    <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
      <Panel className="overflow-hidden">
        <PanelHeader
          title="Agent reasoning feed"
          meta="Step-by-step execution trace from ShopBot Alpha"
          action={
            <Tag tone={deploying ? "amber" : allDone ? "emerald" : "emerald"} dot={deploying}>
              {deploying ? "reasoning" : allDone ? "cycle complete" : "streaming"}
            </Tag>
          }
        />

        <div className="space-y-3 px-5 py-4">
          {STEPS.map((s, i) => {
            const state = stateOf(i);
            return (
              <div
                key={s.label}
                className={cn(
                  "rounded-sm border px-4 py-3 transition-colors",
                  state === "running"
                    ? "border-primary/45 bg-primary/8"
                    : state === "done"
                      ? "border-border bg-secondary/30"
                      : "border-border/70 bg-transparent",
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="shrink-0">
                    {state === "done" ? (
                      <CircleCheck className="size-4 text-primary" />
                    ) : state === "running" ? (
                      <Loader2 className="size-4 animate-spin text-warning" />
                    ) : (
                      <span className="block size-4 rounded-full border border-border-strong" />
                    )}
                  </span>
                  <span className="num shrink-0 text-[11px] text-muted-foreground">
                    0{i + 1}
                  </span>
                  <p
                    className={cn(
                      "min-w-0 flex-1 truncate text-sm",
                      state === "queued" ? "text-muted-foreground" : "text-foreground",
                    )}
                  >
                    {s.label}
                  </p>
                  <Tag tone={state === "queued" ? "slate" : state === "running" ? "amber" : "emerald"}>
                    {state === "running" ? "in progress" : state === "done" ? "verified" : "queued"}
                  </Tag>
                </div>

                {state !== "queued" && (
                  <div className="mt-3 border-t border-border/70 pt-3">
                    <div className="mb-2 flex items-center gap-2">
                      <Terminal className="size-3 text-muted-foreground" />
                      <span className="num text-[11px] text-muted-foreground">{s.code}</span>
                    </div>
                    <ul className="space-y-1">
                      {s.lines
                        .slice(0, state === "done" ? s.lines.length : visibleLines)
                        .map((line) => (
                          <li
                            key={line}
                            className={cn(
                              "num stream-in flex gap-2 text-[11px] leading-relaxed",
                              line.startsWith("warn")
                                ? "text-warning"
                                : line.startsWith("→")
                                  ? "text-primary"
                                  : "text-muted-foreground",
                            )}
                          >
                            <span className="select-none text-border-strong">$</span>
                            <span className="min-w-0 flex-1 break-all">{line}</span>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="border-t border-border px-5 py-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground">
              {allDone ? "4 of 4 steps settled" : `Step ${Math.min(active + 1, 4)} of 4`}
              {deployCount > 0 && ` · ${deployCount} deployment${deployCount > 1 ? "s" : ""} this session`}
            </span>
            <span className="num text-primary">{Math.round(progress)}%</span>
          </div>
          <div className="mt-2">
            <Meter value={progress} />
          </div>
        </div>
      </Panel>

      <Panel className="flex flex-col">
        <PanelHeader title="Control parameters" meta="Bounds applied to the next mandate" />
        <div className="flex-1 space-y-6 px-5 py-5">
          <div>
            <div className="flex items-end justify-between">
              <p className="label-xs">Autonomous spending cap</p>
              <p className="num text-lg font-semibold text-primary">{formatUsd(cap, false)}</p>
            </div>
            <Slider
              className="mt-4"
              value={[cap]}
              min={500}
              max={5000}
              step={100}
              onValueChange={(v) => setCap(v[0] ?? 500)}
            />
            <div className="num mt-2 flex justify-between text-[11px] text-muted-foreground">
              <span>$500</span>
              <span>$5,000</span>
            </div>
          </div>

          <div className="space-y-1">
            {[
              {
                label: "Auto-Authorize Checkout",
                hint: "Settle ACP intents without operator sign-off",
                on: autoAuthorize,
                set: setAutoAuthorize,
              },
              {
                label: "Require Human-in-the-Loop",
                hint: "Pause before any tranche above 40% of cap",
                on: humanLoop,
                set: setHumanLoop,
              },
              {
                label: "Strict Fraud Shield",
                hint: "Block unverified merchants and KYA misses",
                on: fraudShield,
                set: setFraudShield,
              },
            ].map((t) => (
              <div
                key={t.label}
                className="flex items-start justify-between gap-4 rounded-sm border border-border/70 bg-secondary/25 px-3.5 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm">{t.label}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{t.hint}</p>
                </div>
                <Switch checked={t.on} onCheckedChange={t.set} className="mt-0.5 shrink-0" />
              </div>
            ))}
          </div>

          {autoAuthorize && !humanLoop && (
            <div className="flex items-start gap-2.5 rounded-sm border border-warning/40 bg-warning/10 px-3.5 py-3">
              <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" />
              <p className="text-[11px] text-warning">
                Fully autonomous checkout up to {formatUsd(cap, false)} — no human approval gate.
              </p>
            </div>
          )}
          {!fraudShield && (
            <div className="flex items-start gap-2.5 rounded-sm border border-destructive/40 bg-destructive/10 px-3.5 py-3">
              <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-destructive" />
              <p className="text-[11px] text-destructive">
                Fraud shield disabled — unverified merchants can accept mandates.
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-border px-5 py-4">
          <button
            type="button"
            onClick={deploy}
            disabled={deploying}
            className={cn(
              "inline-flex w-full items-center justify-center gap-2 rounded-sm border px-4 py-2.5 text-sm font-medium transition-colors",
              deploying
                ? "cursor-not-allowed border-border-strong bg-secondary/60 text-muted-foreground"
                : "border-primary/50 bg-primary/15 text-primary hover:bg-primary/25",
            )}
          >
            {deploying ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Deploying · step{" "}
                {Math.min(active + 1, 4)}/4
              </>
            ) : (
              <>
                <Rocket className="size-4" /> Deploy Buyer Agent
              </>
            )}
          </button>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Signs a bounded mandate and streams the reasoning trace live.
          </p>
        </div>
      </Panel>
    </div>
  );
}
