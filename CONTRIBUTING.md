# Contributing

Thanks for helping. Resume Builder is small and opinionated, so please read this before you start: it saves you time on a change that wouldn't be merged.

## What fits the project

- **Local-first.** No server, no account, no analytics. A CV never leaves the browser unless the user downloads it or uses AI with their own key.
- **ATS-safe PDFs.** Every template keeps one clean reading order, and tests check its extracted text word for word. The README explains the rules.
- **JSON Resume is the data model.** New fields come from the [JSON Resume schema](https://jsonresume.org/schema), not from new keys of our own.
- **Data and design stay separate.** Any CV renders with any template, and templates never change the data.

Never in scope: accounts, a server database, cloud sync, analytics, and AI writing of resume content.

For anything bigger than a fix, open an issue first, so we can agree on the approach before you write the code.

## Reporting a bug

Say what you did, what you expected and what happened instead, along with your browser, the app's language, the CV's language and the page size (Letter or A4).

**Never attach your real CV.** Reproduce the bug with the sample CV ("Try the demo" on the home page) or a cut-down JSON file with made-up details.

## Setting up

You need Node 26 and pnpm.

```bash
pnpm install
pnpm dev     # http://localhost:3000
```

[AGENTS.md](AGENTS.md) describes the stack, the folders and the code conventions.

## Making a change

1. Branch from `dev`, and open your pull request against `dev`. GitHub suggests `main`, so change the base branch.
2. Keep one goal per pull request.
3. Write commit messages as [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
4. Before you push, run what CI runs:

   ```bash
   pnpm format:check
   pnpm lint
   pnpm test
   pnpm build
   ```

5. For a change to the interface, check it at phone and desktop widths, in light and dark themes, and add screenshots to the pull request.

## Changing a template or the PDF

The ATS tests render every test CV in Letter and A4, extract the text with pdf.js and compare it word for word with the CV. Their output is stored in `tests/__snapshots__/ats/`.

- When the extracted text changes on purpose, run `pnpm test -u` to rewrite the snapshots, and put their diff in the pull request so the change can be reviewed.
- When the sample CV renders differently, the landing page image tests fail. Run `pnpm sample:image` to regenerate the images. It needs Chrome; set `CHROME_PATH` if it isn't found.

## Translations

Every piece of interface text is a message in `src/features/languages/messages/`, one file per language: `en.json`, `es.json`, `fr.json` and `de.json`. Add each new message to all four files; a test fails otherwise. A machine translation is fine: say so in the pull request.

## Code style

oxlint and oxfmt check most of the style (`pnpm lint:fix` and `pnpm format` fix what they can). Three rules they can't check:

- **No comments in code.** Put a non-obvious reason in the commit message, and guard it with a test where you can. Tool directives such as `/// <reference>` are the exception.
- **Tailwind's built-in scale only.** No arbitrary `[…]` values; pick the nearest step.
- **Never disable a lint rule.** Change the code instead.

## Dependencies

Open an issue before adding one. Platform features and the packages already installed come first.

## Agent skills

Skills aren't committed to this repo. These are the recommended skills and their install commands:

**shadcn**

```bash
npx skills add shadcn/ui
```

## License

By contributing, you agree that your work is released under the [MIT License](LICENSE).
