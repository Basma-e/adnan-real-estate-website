import type { Lead } from "@/lib/validators";

type Showing = NonNullable<Lead["showing"]>;

const TIME_LABELS: Record<string, string> = {
  morning: "Morning (9 to 12)",
  afternoon: "Afternoon (12 to 5)",
  evening: "Evening (5 to 8)",
};

const PREAPPROVAL_LABELS: Record<string, string> = {
  yes: "Pre-approved",
  "not-yet": "Not pre-approved yet",
  cash: "Paying cash",
};

export function formatShowingDay(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return value;
  return new Date(y, m - 1, d).toLocaleDateString("en-CA", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function showingSummary(showing: Showing) {
  const lines = [
    `Showing request${showing.listing ? `: ${showing.listing}` : ""}`,
    `Preferred: ${formatShowingDay(showing.date)}, ${TIME_LABELS[showing.time] ?? showing.time}`,
  ];
  if (showing.altDate || showing.altTime) {
    const day = showing.altDate ? formatShowingDay(showing.altDate) : "Any day";
    const time = showing.altTime ? (TIME_LABELS[showing.altTime] ?? showing.altTime) : "any time";
    lines.push(`Backup: ${day}, ${time}`);
  }
  if (showing.preapproval)
    lines.push(PREAPPROVAL_LABELS[showing.preapproval] ?? showing.preapproval);
  return lines;
}

const TOPIC_LABELS: Record<string, string> = {
  buying: "Buying",
  selling: "Selling",
  "moving-up": "Moving up (selling and buying)",
  other: "Something else",
};

export function callSummary(call: NonNullable<Lead["call"]>) {
  return [
    `Call request: ${formatShowingDay(call.date)}, ${TIME_LABELS[call.time] ?? call.time}`,
    `About: ${TOPIC_LABELS[call.topic] ?? call.topic}`,
  ];
}
