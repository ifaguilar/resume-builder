export async function ensureTemporal(): Promise<void> {
  if (!("Temporal" in globalThis)) {
    await import("temporal-polyfill/global");
  }
}
