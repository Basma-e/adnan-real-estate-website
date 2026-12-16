export function formatPrice(value: number) {
  if (!Number.isFinite(value)) return "—";
  // Canadian dollars, written the way Canadians read them: $450,000
  return `$${new Intl.NumberFormat("en-CA", { maximumFractionDigits: 0 }).format(value)}`;
}

export function formatNumber(value: number) {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-CA").format(value);
}

export function formatCount(value: number) {
  if (!Number.isFinite(value)) return "—";
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function formatStatus(status: string) {
  if (status === "active") return "Active";
  if (status === "pending") return "Pending";
  if (status === "sold") return "Sold";
  return status;
}

export function queryValue(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}
