export function formatMetric(value: number | undefined, digits = 2) {
  return typeof value === "number" && Number.isFinite(value)
    ? value.toFixed(digits)
    : "--";
}

export function formatCoordinate(value: number | undefined) {
  return typeof value === "number" && Number.isFinite(value)
    ? value.toFixed(6)
    : "--";
}

export function formatTimestamp(value: string | undefined) {
  if (!value) return "Waiting for GPS time";
  return value.replace(",", " ");
}
