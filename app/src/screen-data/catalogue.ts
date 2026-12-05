/**
 * The curriculum's topics and areas (docs/spec.md section 2). Packs carry only an area id, so titles and the topic an
 * area belongs to live here. An area is open once its pack is installed; until then the picker shows it as coming soon.
 */

export type CatalogueArea = { readonly id: string; readonly title: string; readonly summary: string };
export type Topic = { readonly id: string; readonly title: string; readonly areas: readonly CatalogueArea[] };

/** The maths every other area builds on. It sits under both topics, as the shared foundation of the concept graph. */
export const MATHS_FOUNDATION: CatalogueArea = {
  id: "maths-foundation",
  title: "Maths foundation",
  summary: "Percentages, exponents, series and logarithms",
};

export const TOPICS: readonly Topic[] = [
  {
    id: "finance",
    title: "Finance",
    areas: [
      MATHS_FOUNDATION,
      {
        id: "personal-finance-dk",
        title: "Personal finance (Denmark)",
        summary: "Compounding, investment tax, pensions and costs, the Danish way",
      },
      { id: "microeconomics", title: "Microeconomics", summary: "Prices, markets, firms and households" },
      { id: "macroeconomics", title: "Macroeconomics", summary: "Growth, inflation, interest rates and cycles" },
      { id: "debt-and-credit", title: "Debt and credit", summary: "Loans, mortgages and what borrowing costs" },
      { id: "starting-a-company", title: "Starting a company", summary: "Company forms, accounts, tax and funding" },
      { id: "private-debt", title: "Private debt", summary: "Direct lending and credit funds" },
      { id: "private-capital", title: "Private capital", summary: "Private equity and venture funds" },
    ],
  },
  {
    id: "ai",
    title: "AI",
    areas: [
      MATHS_FOUNDATION,
      {
        id: "agent-patterns",
        title: "Agent and workflow patterns",
        summary: "Chains, routers, orchestrator-worker and multi-agent",
      },
      { id: "llmops", title: "LLMOps", summary: "Evals, tracing, deployment and cost" },
      { id: "llm-best-practices", title: "Best practices", summary: "General and per model provider" },
      {
        id: "ai-regulation",
        title: "AI regulation and compliance",
        summary: "The EU AI Act, DORA and GDPR as they apply to AI",
      },
      {
        id: "ai-adoption",
        title: "Bringing AI into a company",
        summary: "Finding, picking, piloting and scaling AI work",
      },
      {
        id: "ai-automation-choices",
        title: "Choosing the tool and redesigning the process",
        summary: "Rules, RPA, ML or LLMs, and rebuilding the work around them",
      },
      {
        id: "ai-evaluation",
        title: "Evaluating AI systems",
        summary: "Eval sets, graders, metrics and regression suites",
      },
    ],
  },
];

/** Areas that ship with the app but are not part of the curriculum, such as the web demo's sample pack. */
const EXTRA_TITLES: Readonly<Record<string, string>> = { "sample-maths": "Money maths" };

const TITLES = new Map<string, string>([
  ...TOPICS.flatMap((topic) => topic.areas.map((area) => [area.id, area.title] as const)),
  ...Object.entries(EXTRA_TITLES),
]);

/** An area's display name. An unknown id is shown in a readable form: "micro-economics" becomes "Micro economics". */
export function areaTitle(areaId: string): string {
  const listed = TITLES.get(areaId);
  if (listed !== undefined) return listed;
  const words = areaId.replace(/-/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
