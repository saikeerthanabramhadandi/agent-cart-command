import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useState } from "react";
import {
  Activity,
  ChevronsLeft,
  ChevronsRight,
  LayoutDashboard,
  ShieldCheck,
  Terminal,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/primitives";
import { WALLET_BALANCE, formatUsd } from "@/lib/mock-data";
import { useClock } from "@/hooks/use-live";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/delegations", label: "Agent Delegations", icon: Users },
  { to: "/negotiations", label: "Live Negotiations", icon: Activity },
  { to: "/inspector", label: "API Protocol Inspector", icon: Terminal },
  { to: "/guardrails", label: "Security Guardrails", icon: ShieldCheck },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const clock = useClock();

  return (
    <div className="min-h-screen w-full grid-bg">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-background/85 px-4 backdrop-blur-xl sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-7 items-center justify-center rounded-sm border border-primary/50 bg-primary/15">
            <span className="num text-[13px] font-bold text-primary">A</span>
          </div>
          <div className="leading-none">
            <span className="text-sm font-semibold tracking-tight">AgentCart OS</span>
            <span className="ml-2 hidden text-[11px] text-muted-foreground sm:inline">
              Agentic Commerce Platform
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Tag tone="emerald" dot className="hidden md:inline-flex">
            Active Protocols: UCP/ACP
          </Tag>
          <div className="hidden items-center gap-2 border-l border-border pl-3 lg:flex">
            <span className="num text-[11px] text-muted-foreground">{clock ?? "--:--:--"}</span>
          </div>
          <div className="flex items-center gap-2 rounded-sm border border-border-strong bg-secondary/50 px-2.5 py-1.5">
            <Wallet className="size-3.5 text-primary" />
            <div className="leading-none">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Sandbox Wallet
              </p>
              <p className="num mt-0.5 text-[13px] font-semibold">{formatUsd(WALLET_BALANCE)}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside
          className={cn(
            "sticky top-14 z-20 hidden h-[calc(100vh-3.5rem)] shrink-0 flex-col justify-between border-r border-border bg-surface/40 backdrop-blur-xl transition-[width] duration-200 md:flex",
            collapsed ? "w-16" : "w-64",
          )}
        >
          <nav className="flex flex-col gap-1 p-3">
            {!collapsed && <p className="label-xs px-2 pb-2">Control Plane</p>}
            {nav.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "group flex items-center gap-3 rounded-sm border border-transparent px-2.5 py-2 text-sm transition-colors",
                    active
                      ? "border-primary/40 bg-primary/12 text-primary"
                      : "text-muted-foreground hover:border-border-strong hover:bg-secondary/50 hover:text-foreground",
                  )}
                  title={item.label}
                >
                  <item.icon className="size-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="p-3">
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="flex w-full items-center gap-2 rounded-sm border border-border px-2.5 py-2 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
            >
              {collapsed ? (
                <ChevronsRight className="size-4" />
              ) : (
                <>
                  <ChevronsLeft className="size-4" />
                  <span>Collapse</span>
                </>
              )}
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <nav className="flex gap-1 overflow-x-auto border-b border-border bg-surface/40 px-3 py-2 md:hidden">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "whitespace-nowrap rounded-sm border px-2.5 py-1.5 text-xs",
                  pathname === item.to
                    ? "border-primary/40 bg-primary/12 text-primary"
                    : "border-border text-muted-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
