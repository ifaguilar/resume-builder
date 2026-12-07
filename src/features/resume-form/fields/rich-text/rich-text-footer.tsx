import { LengthCounter } from "#/features/resume-form/fields/rich-text/length-counter";
import { FieldDescription } from "#/shared/components/ui/field";

type RichTextFooterProps = {
  description?: string;
  descriptionId: string;
  counterId: string;
  countedText: string;
  limit: number;
};

export function RichTextFooter({
  description,
  descriptionId,
  counterId,
  countedText,
  limit,
}: RichTextFooterProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      {description ? (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      ) : (
        <span />
      )}
      <LengthCounter id={counterId} value={countedText} limit={limit} />
    </div>
  );
}
