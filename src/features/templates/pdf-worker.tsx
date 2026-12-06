import { pdf } from "@react-pdf/renderer";

import { DefaultTemplate } from "#/features/templates/default/default-template";
import { loadMeasureFont } from "#/features/templates/fonts/measure-text";
import { registerFonts } from "#/features/templates/fonts/register-fonts";
import type { PdfRequest, PdfResponse } from "#/features/templates/render-pdf";
import { ensureTemporal } from "#/shared/lib/temporal";

registerFonts();

const scope = self;
let queue: Promise<void> = Promise.resolve();

function reply(response: PdfResponse, transfer: Transferable[]) {
  scope.postMessage(response, { transfer });
}

async function render({ id, resume, settings }: PdfRequest) {
  try {
    await ensureTemporal();
    await loadMeasureFont();
    const blob = await pdf(
      <DefaultTemplate resume={resume} settings={settings} />,
    ).toBlob();
    const buffer = await blob.arrayBuffer();
    reply({ id, buffer }, [buffer]);
  } catch (error) {
    reply({ id, error: String(error) }, []);
  }
}

scope.addEventListener("message", (event: MessageEvent<PdfRequest>) => {
  const request = event.data;
  queue = queue.then(() => render(request));
});
