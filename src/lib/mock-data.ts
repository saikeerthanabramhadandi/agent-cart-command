export type AgentStatus = "negotiating" | "settling" | "scanning" | "paused";

export const WALLET_BALANCE = 2500.0;

export const activeAgent = {
  name: "ShopBot Alpha",
  model: "acp-executor-v3",
  intent: "Procure 50x Mechanical Keyboards under $120/unit with 3-day delivery",
  budgetCeiling: 6000,
  committed: 4380,
  step: 4,
  totalSteps: 6,
  merchantsScanned: 18,
  offersReceived: 7,
  bestUnitPrice: 106.4,
  eta: "3 days (expedited)",
  guardrails: ["Max $120/unit", "No prepaid escrow > $2,000", "Verified merchants only"],
  timeline: [
    { label: "Intent parsed", detail: "UCP intent hash 0x8f21…c4de", done: true },
    { label: "Merchant discovery", detail: "18 catalogs indexed via UCP /discover", done: true },
    { label: "Offer solicitation", detail: "7 quotes returned, 3 within budget", done: true },
    { label: "Counter-offer round 2", detail: "Keychron Bulk — $106.40/unit pending", done: false },
    { label: "Escrow authorization", detail: "Awaiting ACP payment mandate", done: false },
    { label: "Settlement", detail: "Micro-split across 3 merchants", done: false },
  ],
};

export const metrics = [
  { label: "Active Agents", value: 4, kind: "int" as const, delta: "+1 today", trend: "up" as const },
  { label: "Micro-Transactions Settled", value: 1840, kind: "usd" as const, delta: "312 txns", trend: "up" as const },
  { label: "Negotiation Yield", value: 14.2, kind: "pct" as const, delta: "vs list price", trend: "up" as const },
  { label: "Trust / Safety Score", value: 98, kind: "score" as const, delta: "0 violations", trend: "flat" as const },
];

export const agents = [
  { id: "AGT-1042", name: "ShopBot Alpha", status: "negotiating" as AgentStatus, budget: 6000, spent: 4380, scope: "Peripherals procurement", protocol: "UCP + ACP", delegatedBy: "ops@northwind.io", expires: "in 6h 12m" },
  { id: "AGT-1043", name: "RestockDaemon", status: "settling" as AgentStatus, budget: 2400, spent: 2211, scope: "Consumables auto-replenish", protocol: "ACP", delegatedBy: "supply@northwind.io", expires: "in 2d 4h" },
  { id: "AGT-1044", name: "PriceHawk", status: "scanning" as AgentStatus, budget: 800, spent: 96, scope: "Competitive price watch", protocol: "UCP", delegatedBy: "growth@northwind.io", expires: "in 18h" },
  { id: "AGT-1045", name: "LogiRouter", status: "negotiating" as AgentStatus, budget: 3200, spent: 1490, scope: "Freight lane bidding", protocol: "UCP + ACP", delegatedBy: "ops@northwind.io", expires: "in 11h 40m" },
  { id: "AGT-1039", name: "ReturnsBot", status: "paused" as AgentStatus, budget: 500, spent: 0, scope: "RMA arbitration", protocol: "ACP", delegatedBy: "cs@northwind.io", expires: "revoked" },
];

export const inventory = [
  { sku: "KB-MX-87", title: "Keychron Q3 Pro TKL", merchant: "Keychron Bulk", listPrice: 129.0, agentPrice: 106.4, stock: 240, lead: "3 days", verified: true },
  { sku: "KB-GT-104", title: "Glorious GMMK 2 Full", merchant: "PeriphOne Direct", listPrice: 119.99, agentPrice: 112.5, stock: 92, lead: "5 days", verified: true },
  { sku: "KB-AK-68", title: "Akko 5075B Plus", merchant: "Shenzhen Nova", listPrice: 99.0, agentPrice: 94.2, stock: 610, lead: "9 days", verified: false },
  { sku: "SW-LB-70", title: "Gateron Brown Switch x70", merchant: "SwitchLab", listPrice: 24.5, agentPrice: 21.0, stock: 1500, lead: "2 days", verified: true },
  { sku: "MP-DK-90", title: "Desk Mat 900x400 Charcoal", merchant: "PeriphOne Direct", listPrice: 32.0, agentPrice: 27.75, stock: 340, lead: "3 days", verified: true },
  { sku: "CB-USB-C", title: "Coiled USB-C Cable Aviator", merchant: "CableForge", listPrice: 28.0, agentPrice: 24.6, stock: 780, lead: "4 days", verified: true },
];

export const negotiations = [
  {
    id: "NEG-8841",
    agent: "ShopBot Alpha",
    merchant: "Keychron Bulk",
    item: "50x Keychron Q3 Pro TKL",
    round: 2,
    target: 120,
    current: 106.4,
    status: "counter-offer" as const,
    yield: 17.5,
    log: [
      { from: "agent" as const, text: "Requesting bulk quote: 50 units, net-15, 3-day delivery.", t: "12:04:11" },
      { from: "merchant" as const, text: "Quote: $121.00/unit, 4-day delivery.", t: "12:04:18" },
      { from: "agent" as const, text: "Counter: $104.00/unit for 50 units, prepay 40% via ACP escrow.", t: "12:04:26" },
      { from: "merchant" as const, text: "Counter: $106.40/unit, 3-day expedited included.", t: "12:04:39" },
      { from: "agent" as const, text: "Within guardrail. Requesting payment mandate approval.", t: "12:04:41" },
    ],
  },
  {
    id: "NEG-8842",
    agent: "LogiRouter",
    merchant: "FreightBridge",
    item: "LAX→ORD pallet lane x3",
    round: 3,
    target: 1450,
    current: 1288,
    status: "accepted" as const,
    yield: 11.2,
    log: [
      { from: "agent" as const, text: "Lane bid open: 3 pallets, pickup Thursday.", t: "11:51:02" },
      { from: "merchant" as const, text: "Bid $1,410 all-in.", t: "11:51:20" },
      { from: "agent" as const, text: "Counter $1,240 with flexible pickup window.", t: "11:51:31" },
      { from: "merchant" as const, text: "Accepted at $1,288.", t: "11:52:04" },
    ],
  },
  {
    id: "NEG-8843",
    agent: "RestockDaemon",
    merchant: "Shenzhen Nova",
    item: "600x Gateron Brown Switch",
    round: 1,
    target: 0.42,
    current: 0.47,
    status: "stalled" as const,
    yield: 0,
    log: [
      { from: "agent" as const, text: "Requesting $0.42/switch at 600 qty.", t: "10:22:44" },
      { from: "merchant" as const, text: "Floor is $0.47/switch, unverified merchant tier.", t: "10:23:01" },
      { from: "agent" as const, text: "Guardrail block: merchant not KYB-verified. Escalating to human.", t: "10:23:02" },
    ],
  },
];

export const apiLogs = [
  { ts: "12:04:41.882", method: "POST", proto: "ACP", path: "/v1/payment_mandates", status: 201, ms: 142, agent: "ShopBot Alpha", body: '{"amount":5320.00,"currency":"USD","split":3,"intent":"0x8f21c4de"}' },
  { ts: "12:04:39.114", method: "POST", proto: "UCP", path: "/v1/negotiations/8841/counter", status: 200, ms: 88, agent: "ShopBot Alpha", body: '{"unit_price":106.40,"delivery_days":3}' },
  { ts: "12:04:26.507", method: "POST", proto: "UCP", path: "/v1/negotiations/8841/offer", status: 200, ms: 96, agent: "ShopBot Alpha", body: '{"unit_price":104.00,"qty":50,"prepay_pct":40}' },
  { ts: "12:03:58.221", method: "GET", proto: "UCP", path: "/v1/catalog/search?q=mechanical+keyboard", status: 200, ms: 311, agent: "ShopBot Alpha", body: '{"results":18,"page":1}' },
  { ts: "12:02:10.043", method: "POST", proto: "ACP", path: "/v1/settlements", status: 201, ms: 204, agent: "RestockDaemon", body: '{"amount":211.40,"merchant":"SwitchLab"}' },
  { ts: "12:01:44.900", method: "POST", proto: "UCP", path: "/v1/merchants/verify", status: 403, ms: 64, agent: "RestockDaemon", body: '{"error":"kyb_unverified","merchant":"Shenzhen Nova"}' },
  { ts: "11:59:12.775", method: "GET", proto: "ACP", path: "/v1/wallet/balance", status: 200, ms: 41, agent: "PriceHawk", body: '{"available":2500.00,"held":418.00}' },
  { ts: "11:52:04.318", method: "POST", proto: "UCP", path: "/v1/negotiations/8842/accept", status: 200, ms: 118, agent: "LogiRouter", body: '{"total":1288.00,"lane":"LAX-ORD"}' },
];

export const guardrails = [
  { id: "GR-01", name: "Per-transaction ceiling", value: "$2,000", scope: "All agents", enabled: true, triggers: 3, severity: "high" as const },
  { id: "GR-02", name: "Daily wallet burn limit", value: "$3,500 / 24h", scope: "All agents", enabled: true, triggers: 0, severity: "high" as const },
  { id: "GR-03", name: "KYB-verified merchants only", value: "Tier 2+", scope: "Procurement agents", enabled: true, triggers: 1, severity: "critical" as const },
  { id: "GR-04", name: "Human approval above threshold", value: "> $5,000", scope: "ShopBot Alpha", enabled: true, triggers: 1, severity: "medium" as const },
  { id: "GR-05", name: "Delegation TTL", value: "24 hours", scope: "All delegations", enabled: true, triggers: 0, severity: "medium" as const },
  { id: "GR-06", name: "Cross-border settlement", value: "Blocked", scope: "ACP rails", enabled: false, triggers: 0, severity: "low" as const },
];

export const guardrailEvents = [
  { ts: "10:23:02", rule: "GR-03", agent: "RestockDaemon", action: "Blocked", detail: "Shenzhen Nova failed KYB tier check during NEG-8843." },
  { ts: "12:04:41", rule: "GR-04", agent: "ShopBot Alpha", action: "Escalated", detail: "Mandate of $5,320.00 exceeds autonomous threshold — awaiting operator." },
  { ts: "09:41:18", rule: "GR-01", agent: "LogiRouter", action: "Split", detail: "Payment of $2,900 split into 2 settlements to respect ceiling." },
  { ts: "08:12:55", rule: "GR-01", agent: "RestockDaemon", action: "Split", detail: "Payment of $2,211 split across 2 merchants." },
];

export const settlementSeries = [
  120, 180, 96, 240, 310, 205, 168, 402, 288, 344, 210, 176, 298, 412, 366,
];

export function formatUsd(n: number, cents = true) {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
}
