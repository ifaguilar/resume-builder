# Resume Builder

A free, open-source, local-first resume builder. The user edits a [JSON Resume](https://jsonresume.org/schema) in a form, sees the PDF update live, and exports ATS-friendly PDFs.

## Principles

- **Local-first:** no backend, account or telemetry. The only network calls go from the browser to the AI provider, with the user's own key; without a key, resume data never leaves the device.
- **ATS-safe PDFs:** a clean text layer in reading order.
- **One source of truth:** a single JSON Resume object; the form, preview and exports derive from it. Presentation and the file name live in a separate `settings` object.
- **Warn, never block:** validation shows warnings; unknown data and values a control can't produce are kept and shown, never dropped.

## Tech stack

A client-only SPA on TanStack Router and Vite (React 19, TypeScript 7, TanStack Form), Zod 4, `@react-pdf/renderer`, Tiptap (rich-text fields, stored as Markdown), Paraglide JS (UI translations), shadcn/ui on Base UI, Tailwind CSS 4, Motion, Temporal for dates, Vitest, oxlint, oxfmt, pnpm.

## Commands

```bash
pnpm dev            # dev server on http://localhost:3000
pnpm build
pnpm test
pnpm lint           # includes type checking
pnpm lint:fix
pnpm format
pnpm format:check
pnpm sample:image   # regenerate the landing page images (needs Chrome)
```

## Structure

```
src/
  routes/           thin TanStack file routes
  pages/<name>/     landing, editor, demo, app-errors: they put features together
  features/<name>/  one folder per feature, never one inside another; features/resume is the shared domain model
  shared/           code used by several features
    components/ui/  shadcn components; don't hand-edit
tests/              Vitest suites and fixtures
```

Imports go one way: shared, features, pages, routes. The ordered lists in `oxlint.config.ts` say which features and pages each one may import, and `pnpm lint` enforces them; add a line for a new folder.

## Conventions

- Named constants, strings included, live in the feature's `constants.ts`.
- UI text is a message in `features/languages/messages/{locale}.json` (keys start with the feature), called by name: `m.design_page_title()`.
- Icon-only buttons go through `IconTooltip`.
- Warnings use the amber `warning` color, never destructive red.
- Form tips give CV advice only (headline, achievement bullets, job-posting keywords).
- PDF templates map Tailwind sizes through `createTw(config, { ptPerRem })`; no named size tokens.
