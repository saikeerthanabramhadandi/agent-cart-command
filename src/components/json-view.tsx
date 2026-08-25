import { cn } from "@/lib/utils";

/** Minimal JSON syntax highlighter using design tokens only. */
export function JsonView({ value, className }: { value: unknown; className?: string }) {
  const text = JSON.stringify(value, null, 2);
  const lines = text.split("\n");

  return (
    <pre className={cn("num overflow-auto text-[11px] leading-relaxed", className)}>
      {lines.map((line, i) => {
        const match = /^(\s*)"([^"]+)":\s?(.*)$/.exec(line);
        return (
          <div key={i} className="flex gap-3">
            <span className="w-6 shrink-0 select-none text-right text-border-strong">{i + 1}</span>
            <span className="min-w-0 break-all">
              {match ? (
                <>
                  {match[1]}
                  <span className="text-info">&quot;{match[2]}&quot;</span>
                  <span className="text-muted-foreground">: </span>
                  <ValueSpan raw={match[3] ?? ""} />
                </>
              ) : (
                <span className="text-muted-foreground">{line}</span>
              )}
            </span>
          </div>
        );
      })}
    </pre>
  );
}

function ValueSpan({ raw }: { raw: string }) {
  const trailing = raw.endsWith(",") ? "," : "";
  const body = trailing ? raw.slice(0, -1) : raw;
  const tone =
    body.startsWith('"')
      ? "text-primary"
      : body === "true" || body === "false" || body === "null"
        ? "text-warning"
        : /^-?\d/.test(body)
          ? "text-foreground"
          : "text-muted-foreground";
  return (
    <>
      <span className={tone}>{body}</span>
      <span className="text-muted-foreground">{trailing}</span>
    </>
  );
}
