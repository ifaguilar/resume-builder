export function points(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}
