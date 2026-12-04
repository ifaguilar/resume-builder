import { useState } from "react";

import { titleFieldText } from "#/features/design/section-settings";
import { PREVIEW_DEBOUNCE_MS } from "#/features/editor/constants";
import { Input } from "#/shared/components/ui/input";
import { useDebouncedCommit } from "#/shared/lib/use-debounced-commit";

export function SectionTitleInput({
  value,
  placeholder,
  label,
  onCommit,
}: {
  value: string | undefined;
  placeholder: string;
  label: string;
  onCommit: (text: string) => void;
}) {
  const [text, setText] = useState(value ?? "");
  const [previousValue, setPreviousValue] = useState(value);
  const [focused, setFocused] = useState(false);
  const saver = useDebouncedCommit(onCommit, PREVIEW_DEBOUNCE_MS);

  if (value !== previousValue) {
    setPreviousValue(value);
    setText(titleFieldText({ text, value, previousValue, focused }));
  }

  return (
    <Input
      value={text}
      placeholder={placeholder}
      aria-label={label}
      className="min-w-0 basis-full @md/form:flex-1 @md/form:basis-0"
      onChange={(event) => {
        setText(event.target.value);
        saver().schedule(event.target.value);
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        saver().flush();
        setText((current) => {
          const trimmed = current.trim();
          return trimmed === placeholder ? "" : trimmed;
        });
      }}
    />
  );
}
