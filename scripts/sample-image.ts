import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

import { createCanvas } from "@napi-rs/canvas";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { build, preview, runnerImport } from "vite";

type SampleVariant = { name: string; widths: readonly number[] };
type SampleModule = {
  SAMPLE_VARIANTS: readonly SampleVariant[];
  registerSampleFonts: (publicDir: URL) => Promise<void>;
  renderSampleVariant: (variant: SampleVariant) => Promise<Uint8Array>;
  pdfFingerprint: (pdf: Uint8Array) => string;
};
type CdpResponse = {
  id?: number;
  result?: Record<string, unknown>;
  error?: { message: string };
};
type Page = Awaited<ReturnType<typeof connect>>;
type Shot = {
  file: URL;
  path: string;
  scheme: "light" | "dark";
  draft: boolean;
  width: number;
  height: number;
  scale: number;
  mobile: boolean;
  format: "webp" | "png";
  ready: string;
  open?: string;
};

const ROOT = new URL("../", import.meta.url);
const ROOT_DIR = fileURLToPath(ROOT);
const PUBLIC_DIR = new URL("public", ROOT);
const EDITOR_IMAGES_DIR = new URL("src/pages/landing/images/", ROOT);
const CV_IMAGES_DIR = new URL("src/features/sample/images/", ROOT);
const VARIANTS_MODULE = "/src/features/sample/sample-variants.tsx";
const SAMPLE_RESUME = new URL("src/features/sample/sample-resume.json", ROOT);
const SOCIAL_IMAGE = new URL("public/og-image.png", ROOT);

const FIRST_PAGE = 1;
const WEBP_QUALITY = 90;
const SCREENSHOT_QUALITY = 85;
const POLL_MS = 200;
const POLL_TRIES = 150;
const SETTLE_MS = 1500;
const DRAFT_FORMAT_VERSION = 1;
const JSON_INDENT = 2;
const CHROME_EXE = "Google/Chrome/Application/chrome.exe";

const PREVIEW_DRAWN =
  "[...document.querySelectorAll('canvas')].some((canvas) => canvas.width > 0)";
const WORK_STEP = "/editor?step=work";
const FIRST_JOB =
  "document.querySelector('[data-step-section=work] h3 button')";
const HERO_LOADED =
  "document.querySelector('img[fetchpriority=high]')?.complete === true";

const DESKTOP = { width: 1600, height: 1000, scale: 1.8, mobile: false };
const PHONE = { width: 390, height: 760, scale: 3, mobile: true };
const SOCIAL = { width: 1200, height: 630, scale: 1, mobile: false };

function imageFile(name: string, folder: URL): URL {
  return new URL(`${name}.webp`, folder);
}

const EDITOR_SHOTS = (["light", "dark"] as const).flatMap((scheme): Shot[] => [
  {
    file: imageFile(`editor-${scheme}`, EDITOR_IMAGES_DIR),
    path: WORK_STEP,
    scheme,
    draft: true,
    ...DESKTOP,
    format: "webp",
    ready: `${FIRST_JOB} && ${PREVIEW_DRAWN}`,
    open: FIRST_JOB,
  },
  {
    file: imageFile(`editor-phone-${scheme}`, EDITOR_IMAGES_DIR),
    path: WORK_STEP,
    scheme,
    draft: true,
    ...PHONE,
    format: "webp",
    ready: FIRST_JOB,
    open: FIRST_JOB,
  },
]);

const SOCIAL_SHOT: Shot = {
  file: SOCIAL_IMAGE,
  path: "/",
  scheme: "light",
  draft: false,
  ...SOCIAL,
  format: "png",
  ready: HERO_LOADED,
};

function inSequence<T>(
  items: readonly T[],
  run: (item: T) => Promise<void>,
): Promise<void> {
  return items.reduce<Promise<void>>(
    (previous, item) => previous.then(() => run(item)),
    Promise.resolve(),
  );
}

async function poll<T>(
  read: () => Promise<T | undefined>,
  triesLeft = POLL_TRIES,
): Promise<T> {
  const value = await read().catch(() => undefined);
  if (value !== undefined) {
    return value;
  }
  if (triesLeft <= 1) {
    throw new Error("Timed out waiting for Chrome");
  }
  await sleep(POLL_MS);
  return poll(read, triesLeft - 1);
}

function isRenderContext(value: unknown): value is CanvasRenderingContext2D {
  return typeof value === "object" && value !== null && "drawImage" in value;
}

async function rasterize(pdf: Uint8Array, width: number): Promise<Uint8Array> {
  const task = getDocument({ data: new Uint8Array(pdf) });
  try {
    const document = await task.promise;
    const page = await document.getPage(FIRST_PAGE);
    const pageWidth = page.getViewport({ scale: 1 }).width;
    const viewport = page.getViewport({ scale: width / pageWidth });
    const canvas = createCanvas(viewport.width, viewport.height);
    const canvasContext: unknown = canvas.getContext("2d");
    if (!isRenderContext(canvasContext)) {
      throw new Error("No 2D canvas context");
    }
    await page.render({ canvas: null, canvasContext, viewport }).promise;
    return await canvas.encode("webp", WEBP_QUALITY);
  } finally {
    await task.destroy();
  }
}

async function renderCvImages(): Promise<void> {
  const { module } = await runnerImport<SampleModule>(VARIANTS_MODULE, {
    root: ROOT_DIR,
    configFile: false,
    logLevel: "warn",
    resolve: { alias: { "#/": `${ROOT_DIR}src/` } },
  });
  await module.registerSampleFonts(PUBLIC_DIR);
  const fingerprints: Record<string, string> = {};
  await inSequence(module.SAMPLE_VARIANTS, async (variant) => {
    const pdf = await module.renderSampleVariant(variant);
    fingerprints[variant.name] = module.pdfFingerprint(pdf);
    await inSequence(variant.widths, async (width) => {
      const name = `${variant.name}-${width}`;
      await writeFile(
        imageFile(name, CV_IMAGES_DIR),
        await rasterize(pdf, width),
      );
      console.log(`wrote ${name}.webp`);
    });
  });
  await writeFile(
    new URL("fingerprints.json", CV_IMAGES_DIR),
    `${JSON.stringify(fingerprints, null, JSON_INDENT)}\n`,
  );
}

function chromePath(): string {
  const { CHROME_PATH, PROGRAMFILES, LOCALAPPDATA } = process.env;
  const programFilesX86 = process.env["PROGRAMFILES(X86)"];
  const candidates = [
    CHROME_PATH,
    PROGRAMFILES && path.join(PROGRAMFILES, CHROME_EXE),
    programFilesX86 && path.join(programFilesX86, CHROME_EXE),
    LOCALAPPDATA && path.join(LOCALAPPDATA, CHROME_EXE),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ];
  const found = candidates.find(
    (candidate): candidate is string =>
      typeof candidate === "string" && existsSync(candidate),
  );
  if (!found) {
    throw new Error("Chrome not found: set CHROME_PATH");
  }
  return found;
}

async function connect(webSocketUrl: string) {
  const socket = new WebSocket(webSocketUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });
  let nextId = 0;
  const pending = new Map<number, (response: CdpResponse) => void>();
  socket.addEventListener("message", (event) => {
    const response: CdpResponse = JSON.parse(String(event.data));
    if (response.id !== undefined) {
      pending.get(response.id)?.(response);
      pending.delete(response.id);
    }
  });
  async function send(
    method: string,
    params: Record<string, unknown> = {},
  ): Promise<Record<string, unknown>> {
    nextId += 1;
    const id = nextId;
    const response = await new Promise<CdpResponse>((resolve) => {
      pending.set(id, resolve);
      socket.send(JSON.stringify({ id, method, params }));
    });
    if (response.error) {
      throw new Error(`${method}: ${response.error.message}`);
    }
    return response.result ?? {};
  }
  async function isTrue(expression: string): Promise<true | undefined> {
    const { result } = await send("Runtime.evaluate", {
      expression: `(${expression}) ? "yes" : "no"`,
      awaitPromise: true,
      returnByValue: true,
    });
    return JSON.stringify(result).includes('"yes"') ? true : undefined;
  }
  return { send, isTrue, close: () => socket.close() };
}

async function capture(page: Page, origin: string, shot: Shot, draft: string) {
  await page.send("Emulation.setDeviceMetricsOverride", {
    width: shot.width,
    height: shot.height,
    deviceScaleFactor: shot.scale,
    mobile: shot.mobile,
  });
  await page.send("Page.navigate", { url: `${origin}/` });
  await poll(() => page.isTrue("document.readyState === 'complete'"));
  const seed = [
    "localStorage.clear()",
    `localStorage.setItem("color-scheme", ${JSON.stringify(shot.scheme)})`,
    `localStorage.setItem("ui-language", "en")`,
    shot.draft ? `localStorage.setItem("draft", ${JSON.stringify(draft)})` : "",
    "true",
  ];
  await page.isTrue(`(() => { ${seed.join(";")} })()`);
  await page.send("Page.navigate", { url: `${origin}${shot.path}` });
  await poll(() =>
    page.isTrue(`document.readyState === 'complete' && ${shot.ready}`),
  );
  await page.isTrue("document.fonts.ready.then(() => true)");
  if (shot.open) {
    await page.isTrue(`(${shot.open}.click(), true)`);
  }
  await sleep(SETTLE_MS);
  const { data } = await page.send("Page.captureScreenshot", {
    format: shot.format,
    ...(shot.format === "webp" ? { quality: SCREENSHOT_QUALITY } : {}),
  });
  await writeFile(shot.file, Buffer.from(String(data), "base64"));
  console.log(`wrote ${path.basename(fileURLToPath(shot.file))}`);
}

async function captureApp(shots: readonly Shot[]): Promise<void> {
  const outDir = await mkdtemp(path.join(tmpdir(), "resume-builder-build-"));
  const profile = await mkdtemp(path.join(tmpdir(), "resume-builder-chrome-"));
  await build({
    root: ROOT_DIR,
    logLevel: "warn",
    build: { outDir, emptyOutDir: true },
  });
  const server = await preview({
    root: ROOT_DIR,
    logLevel: "warn",
    build: { outDir },
    preview: { port: 0, host: "127.0.0.1", open: false },
  });
  const origin = server.resolvedUrls?.local[0]?.replace(/\/$/, "");
  const chrome = spawn(chromePath(), [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    "--lang=en-US",
    "about:blank",
  ]);
  const exited = new Promise((resolve) => chrome.once("exit", resolve));
  try {
    if (!origin) {
      throw new Error("The preview server has no address");
    }
    const port = await poll(async () => {
      const text = await readFile(
        path.join(profile, "DevToolsActivePort"),
        "utf8",
      );
      return text.split("\n")[0] || undefined;
    });
    const target = await poll(async () => {
      const response = await fetch(`http://127.0.0.1:${port}/json/list`);
      const targets: { type: string; webSocketDebuggerUrl: string }[] =
        await response.json();
      return targets.find(({ type }) => type === "page");
    });
    const page = await connect(target.webSocketDebuggerUrl);
    const resume: unknown = JSON.parse(await readFile(SAMPLE_RESUME, "utf8"));
    const draft = JSON.stringify({ version: DRAFT_FORMAT_VERSION, resume });
    await page.send("Page.enable");
    await page.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }],
    });
    await inSequence(shots, (shot) => capture(page, origin, shot, draft));
    page.close();
  } finally {
    chrome.kill();
    await exited;
    await server.close();
    await rm(outDir, { recursive: true, force: true });
    await rm(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}

await renderCvImages();
await captureApp(EDITOR_SHOTS);
await captureApp([SOCIAL_SHOT]);
