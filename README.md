<p align="center">
  <img src="public/logomark.svg" alt="" width="72" height="72">
</p>

<h1 align="center">Resume Builder</h1>

<p align="center">
  Build a CV that hiring software reads perfectly. Free and open source, with no account: your CV is saved in your browser.
</p>

<p align="center">
  <a href="https://resume-builder.isaacaguilar.dev"><strong>Try it</strong></a>
  ·
  <a href="https://resume-builder.isaacaguilar.dev/demo"><strong>Demo</strong></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="src/features/landing/images/editor-dark.webp">
  <img src="src/features/landing/images/editor-light.webp" alt="The editor: the form on the left, the live PDF preview of a sample CV on the right">
</picture>

## Your data stays on your device

Resume Builder has no server, no account and no analytics. Your CV is saved in this browser's local storage and leaves it only when you download a PDF or a JSON file, or when you use AI with your own key.

- The browser keeps four things for this site: your draft, a backup of a draft that couldn't be read, your theme and the app's language.
- AI is off until you enter your own key. Your browser then talks straight to the AI provider you choose (Anthropic for Claude, Google for Gemini, or OpenAI). The key is kept in that tab only, and closing the tab forgets it.
- The [demo](https://resume-builder.isaacaguilar.dev/demo) keeps its made-up CV apart from yours, and forgets it when you close the tab.
- The site that serves the app sees ordinary page requests, like any website. It never sees your CV.
- Clearing this site's data in your browser deletes the draft. Export a JSON file to keep a copy you own.

## Why ATS-safe matters

This project started as a replacement for a CV designed in a design tool: it looked right, but its PDF gave "Architected" to hiring software as "A rchitected". Many good-looking PDFs come apart like that when an applicant tracking system (ATS) or an AI screener reads them: words split, columns mix and bullets drift.

So every template follows these rules:

- **One reading order, top to bottom.** Parsers read text in the order the PDF stores it, so columns and floating boxes come out mixed.
- **No letter-spacing.** Spaced-out letters come out as separate words.
- **No ligatures or hyphenation.** A ligature draws two letters as one glyph, and a hyphen cuts a word in two.
- **Real text.** Bullets are real `•` characters, nothing is a picture of text, no icon stands in for a word, and section titles are the standard ones parsers expect.
- **No contact details in page headers or footers.** Many parsers skip them.

The rules are tested, not just followed. In CI, every template renders every test CV in Letter and in A4, pdf.js extracts the text, and the text is compared word for word with the CV. A split word, a missing or out-of-order word, or a bullet on a line of its own fails the check.

## Features

- A step-by-step form, with CV tips under the key fields and a score that shows what to add next
- A live PDF preview that updates as you type
- Letter or A4 pages
- Two templates, Modern and Classic
- Seven accent colors, or one of your own
- Sections you can reorder, rename and hide
- A CV in English, Spanish, French or German, set apart from the app's own language (the same four)
- Import and export in [JSON Resume](https://jsonresume.org), an open standard
- Light and dark themes

## Run it yourself

You need Node 26 and pnpm.

```bash
pnpm install
pnpm dev     # http://localhost:3000
pnpm test
pnpm build
```

`pnpm build` writes a static site to `dist/`. Serve it from any static host that answers every path with `index.html`, so `/editor` and `/demo` load directly.

[AGENTS.md](AGENTS.md) describes the stack, the folder structure and the code conventions.

Want to help? Read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
