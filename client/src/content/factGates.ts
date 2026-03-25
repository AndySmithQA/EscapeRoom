import type { FactId } from "./factsCatalog";

export type FactGateCopy = {
  title: string;
  prompt: string;
  hint?: string;
  placeholder: string;
  inputKind: "text" | "number";
};

/** Player-facing puzzle copy (answers validated on server). */
export const FACT_GATE_COPY: Record<FactId, FactGateCopy> = {
  impact_path: {
    title: "Error budget quick-check",
    prompt:
      "Checkout availability SLO is 99.9% for the calendar month (~43.2 minutes of bad time allowed). " +
      "Finance + CS say you’ve already burned 28.8 minutes this month. " +
      "How many minutes of error budget remain (one decimal)?",
    hint: "Subtract burned from the monthly allowance.",
    placeholder: "Minutes, one decimal",
    inputKind: "number",
  },
  use_dependency: {
    title: "USE method",
    prompt:
      "In the USE framework (Utilization, Saturation, Errors), which dimension best answers: " +
      "“How much extra work is queued because the resource can’t accept more right now?”",
    hint: "Not utilization alone — think queueing.",
    placeholder: "Dimension name",
    inputKind: "text",
  },
  culprit_release: {
    title: "Change correlation",
    prompt:
      "Deploy train summary: v2.4.0 is stable baseline; v2.4.1 was promoted to prod with the payments risk bundle. " +
      "Which version should you treat as the suspect change when aligning metrics and logs?",
    hint: "The newer prod train, not the baseline.",
    placeholder: "Deploy version / tag",
    inputKind: "text",
  },
  alert_discipline: {
    title: "Paging hygiene",
    prompt:
      "Binder note: “MTTA improved but MTTR regressed — we woke six teams for the same dependency blip.” " +
      "What do you merge or dampen first so pages carry new information (one word)?",
    hint: "Think duplicate pages, retry loops, or flapping with no delta.",
    placeholder: "Single word or short phrase",
    inputKind: "text",
  },
  customer_north_star: {
    title: "Customer score math",
    prompt:
      "Bridge widget: transactional CSAT baseline was 88. Incident strip shows a 12-point drop from that baseline. " +
      "What is the current CSAT score (integer)?",
    hint: "Simple subtraction.",
    placeholder: "Integer CSAT",
    inputKind: "number",
  },
  automation_poster: {
    title: "Burn-rate policy",
    prompt:
      "Poster excerpt: “If multi-window burn exceeds 2× the steady budget consumption for 30 minutes, execute rollback playbook.” " +
      "Steady-state burn is 0.4 error-budget fractions per hour. What hourly burn rate trips the policy (decimal)?",
    hint: "Double the steady rate.",
    placeholder: "Burn rate (decimal)",
    inputKind: "number",
  },
};
