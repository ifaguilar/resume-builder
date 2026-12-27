function nameInItself(language: string): string | undefined {
  try {
    return new Intl.DisplayNames([language], { type: "language" }).of(language);
  } catch {
    return undefined;
  }
}

export function languageName(language: string): string {
  const name = nameInItself(language);
  return name
    ? name.charAt(0).toLocaleUpperCase(language) + name.slice(1)
    : language;
}
