export function joinIds(...ids: (string | false | undefined)[]): string {
  return ids.filter(Boolean).join(" ");
}
