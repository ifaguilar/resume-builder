import { DemoBanner } from "#/features/demo/components/demo-banner";
import { demoStorage } from "#/features/demo/demo-storage";
import { SAMPLE_DRAFT } from "#/features/demo/sample-draft";
import { EditorPage } from "#/features/editor/components/editor-page";
import type { EditorDemo } from "#/features/editor/components/editor-page";
import type { Draft } from "#/features/storage/draft-format";

const DEMO: EditorDemo = { banner: <DemoBanner />, sample: SAMPLE_DRAFT };

export function DemoPage({ draft }: { draft: Draft | undefined }) {
  return <EditorPage draft={draft} storage={demoStorage} demo={DEMO} />;
}
