export function getShippingWindow(orderDateInput: string | Date) {
  const base = new Date(orderDateInput);
  const startDate = new Date(base);
  const endDate = new Date(base);

  startDate.setDate(base.getDate() + 7);
  endDate.setDate(base.getDate() + 9);

  const fmt = (d: Date) =>
    d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return {
    startIso: startDate.toISOString(),
    endIso: endDate.toISOString(),
    startLabel: fmt(startDate),
    endLabel: fmt(endDate),
    label: `${fmt(startDate)} – ${fmt(endDate)} (7–9 days)`,
  };
}

export function formatOrderId(id: string | number) {
  const raw = String(id);
  return raw.startsWith("TVY-") ? raw : `TVY-${raw.slice(0, 8).toUpperCase()}`;
}