export function oneOf<T extends string>(
  values: readonly T[],
  value: unknown,
  fallback: T,
): T {
  return values.find((option) => option === value) ?? fallback;
}
