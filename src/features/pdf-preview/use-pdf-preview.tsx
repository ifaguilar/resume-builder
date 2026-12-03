import { pdf } from "@react-pdf/renderer";
import type {
  PDFDocumentLoadingTask,
  PDFDocumentProxy,
} from "pdfjs-dist/legacy/build/pdf.mjs";
import { useEffect, useRef, useState } from "react";

import { createLatestRender } from "#/features/pdf-preview/latest-render";
import { pageScale } from "#/features/pdf-preview/page-scale";
import type { Zoom } from "#/features/pdf-preview/zoom";
import type { Resume } from "#/features/resume/resume-schema";
import type { Settings } from "#/features/resume/settings-schema";
import { DefaultTemplate } from "#/features/templates/default/default-template";
import { loadDocument, loadPdfjs } from "#/shared/lib/pdfjs";

type DocumentInput = { resume: Resume; settings: Settings };
type LoadedDocument = { task: PDFDocumentLoadingTask; proxy: PDFDocumentProxy };
type Layout = { width: number; zoom: Zoom };
type DrawInput = { document: LoadedDocument; layout: Layout };

export type DrawnPage = {
  canvas: HTMLCanvasElement;
  textLayer: HTMLDivElement;
  number: number;
  width: number;
  height: number;
  scale: number;
};

const FIRST_PAGE = 1;

async function loadPreviewDocument({
  resume,
  settings,
}: DocumentInput): Promise<LoadedDocument> {
  const blob = await pdf(
    <DefaultTemplate resume={resume} settings={settings} />,
  ).toBlob();
  const task = await loadDocument(new Uint8Array(await blob.arrayBuffer()));
  try {
    return { task, proxy: await task.promise };
  } catch (error) {
    await task.destroy();
    throw error;
  }
}

async function drawPage(
  proxy: PDFDocumentProxy,
  pageNumber: number,
  { width, zoom }: Layout,
): Promise<DrawnPage> {
  const lib = await loadPdfjs();
  const page = await proxy.getPage(pageNumber);
  const unscaled = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({
    scale: pageScale(width, unscaled.width, zoom),
  });
  const pixelRatio = window.devicePixelRatio;

  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width * pixelRatio);
  canvas.height = Math.floor(viewport.height * pixelRatio);
  canvas.className = "block size-full";
  await page.render({
    canvas,
    viewport,
    transform: [pixelRatio, 0, 0, pixelRatio, 0, 0],
  }).promise;

  const textLayer = document.createElement("div");
  textLayer.className = "textLayer";
  await new lib.TextLayer({
    textContentSource: page.streamTextContent(),
    container: textLayer,
    viewport,
  }).render();

  return {
    canvas,
    textLayer,
    number: pageNumber,
    width: unscaled.width,
    height: unscaled.height,
    scale: viewport.scale,
  };
}

function drawPages({ document, layout }: DrawInput): Promise<DrawnPage[]> {
  return Promise.all(
    Array.from({ length: document.proxy.numPages }, (_, index) =>
      drawPage(document.proxy, index + FIRST_PAGE, layout),
    ),
  );
}

export function usePdfPreview(
  resume: Resume,
  settings: Settings,
  width: number,
  zoom: Zoom,
) {
  const [pages, setPages] = useState<DrawnPage[] | undefined>(undefined);
  const [documentError, setDocumentError] = useState(false);
  const [drawError, setDrawError] = useState(false);
  const documentRef = useRef<LoadedDocument | null>(null);
  const layoutRef = useRef<Layout>({ width, zoom });
  const stagesRef = useRef<{
    load: ReturnType<typeof createLatestRender<DocumentInput, LoadedDocument>>;
    draw: ReturnType<typeof createLatestRender<DrawInput, DrawnPage[]>>;
  } | null>(null);

  useEffect(() => {
    void loadPdfjs();
    const draw = createLatestRender<DrawInput, DrawnPage[]>({
      render: drawPages,
      onResult: (result) => {
        setPages(result);
        setDrawError(false);
      },
      onError: () => setDrawError(true),
    });
    const load = createLatestRender<DocumentInput, LoadedDocument>({
      render: loadPreviewDocument,
      onResult: (loaded) => {
        const previous = documentRef.current;
        documentRef.current = loaded;
        setDocumentError(false);
        if (layoutRef.current.width > 0) {
          draw.request({ document: loaded, layout: layoutRef.current });
        }
        void previous?.task.destroy();
      },
      onError: () => setDocumentError(true),
      onDiscard: (loaded) => void loaded.task.destroy(),
    });
    stagesRef.current = { load, draw };
    return () => {
      load.dispose();
      draw.dispose();
      void documentRef.current?.task.destroy();
      documentRef.current = null;
    };
  }, []);

  useEffect(() => {
    stagesRef.current?.load.request({ resume, settings });
  }, [resume, settings]);

  useEffect(() => {
    const layout = { width, zoom };
    layoutRef.current = layout;
    const loaded = documentRef.current;
    if (loaded && width > 0) {
      stagesRef.current?.draw.request({ document: loaded, layout });
    }
  }, [width, zoom]);

  return { pages, error: documentError || drawError };
}
