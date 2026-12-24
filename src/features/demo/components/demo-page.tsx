import type { Draft } from "#/features/storage/draft-format";
import { DemoBanner } from "#/pages/demo/components/demo-banner";
import { demoStorage } from "#/pages/demo/demo-storage";
import { SAMPLE_DRAFT } from "#/pages/demo/sample-draft";
import { EditorPage } from "#/pages/editor/components/editor-page";
import type { EditorDemo } from "#/pages/editor/components/editor-page";

const DEMO: EditorDemo = { banner: <DemoBanner />, sample: SAMPLE_DRAFT };

export function DemoPage({ draft }: { draft: Draft | undefined }) {
  return <EditorPage draft={draft} storage={demoStorage} demo={DEMO} />;
}
