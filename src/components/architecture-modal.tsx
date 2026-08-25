import { Boxes, Cpu, Github, Layers, Linkedin, Palette, Workflow } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tag } from "@/components/primitives";

const STACK = [
  {
    icon: Layers,
    name: "React 19 + TanStack Start",
    detail: "File-based routing, SSR-safe route heads, typed loaders per view.",
    tags: ["React 19", "TanStack Router", "Vite 7"],
  },
  {
    icon: Palette,
    name: "Tailwind CSS v4 design system",
    detail: "CSS-first tokens (slate #0F172A / emerald #10B981), glassmorphism panels, shadcn primitives.",
    tags: ["Tailwind v4", "shadcn/ui", "Inter + JetBrains Mono"],
  },
  {
    icon: Cpu,
    name: "Mock LLM tool calling",
    detail: "Deterministic agent reasoning traces simulating UCP /discover, ACP /kya, /negotiate and /settle tool calls.",
    tags: ["UCP", "ACP", "Tool-call traces"],
  },
  {
    icon: Workflow,
    name: "State management",
    detail: "Local component state plus custom live-simulation hooks (useTick, useDriftingNumber, useStream) for streaming telemetry.",
    tags: ["React hooks", "Live simulation"],
  },
  {
    icon: Boxes,
    name: "Data layer",
    detail: "Typed mock domain model: agents, mandates, inventory, negotiations, protocol logs and guardrail policies.",
    tags: ["TypeScript", "Mock fixtures"],
  },
] as const;

const LINKEDIN = "https://www.linkedin.com/in/boga-vamshi";
const GITHUB = "https://github.com/bogavamshi";

export function ArchitectureModal() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-sm border border-border-strong bg-secondary/50 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/45 hover:text-primary"
        >
          <Layers className="size-3.5" /> System Architecture
        </button>
      </DialogTrigger>
      <DialogContent className="glass max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-base">System architecture — AgentCart OS</DialogTitle>
          <DialogDescription>
            A front-end simulation of an agentic commerce control plane. No live merchant is charged;
            every protocol call is a deterministic mock of UCP/ACP behaviour.
          </DialogDescription>
        </DialogHeader>

        <ul className="space-y-3">
          {STACK.map((s) => (
            <li
              key={s.name}
              className="rounded-sm border border-border/70 bg-secondary/25 px-4 py-3.5"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-sm border border-primary/40 bg-primary/12">
                  <s.icon className="size-4 text-primary" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{s.detail}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {s.tags.map((t) => (
                      <Tag key={t} tone="slate">
                        {t}
                      </Tag>
                    ))}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="grid gap-2 border-t border-border pt-4 sm:grid-cols-2">
          <a
            href={LINKEDIN}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center justify-center gap-2 rounded-sm border border-info/40 bg-info/10 px-3 py-2 text-xs font-medium text-info transition-colors hover:bg-info/20"
          >
            <Linkedin className="size-3.5" /> LinkedIn
          </a>
          <a
            href={GITHUB}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center justify-center gap-2 rounded-sm border border-primary/45 bg-primary/12 px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/20"
          >
            <Github className="size-3.5" /> GitHub
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
