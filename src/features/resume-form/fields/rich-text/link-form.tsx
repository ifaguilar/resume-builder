import type { Editor } from "@tiptap/core";
import { useId, useState } from "react";

import { linkHref } from "#/features/resume-form/fields/rich-text/link-href";
import {
  applyLink,
  currentHref,
  linkRange,
  removeLink,
} from "#/features/resume-form/fields/rich-text/rich-text-commands";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";
import { Field, FieldLabel } from "#/shared/components/ui/field";
import { Input } from "#/shared/components/ui/input";

type LinkFormProps = {
  editor: Editor;
  onDone: () => void;
};

export function LinkForm({ editor, onDone }: LinkFormProps) {
  const id = useId();
  const warningId = useId();
  const [range] = useState(() => linkRange(editor));
  const [existing] = useState(() => currentHref(editor));
  const [address, setAddress] = useState(existing ?? "");
  const [invalid, setInvalid] = useState(false);

  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const href = linkHref(address);
        if (href === undefined) {
          setInvalid(true);
          return;
        }
        applyLink(editor, range, href);
        onDone();
      }}
    >
      <Field
        data-invalid={invalid || undefined}
        className="gap-1.5 data-[invalid=true]:text-warning"
      >
        <FieldLabel htmlFor={id}>{m.form_link_address_label()}</FieldLabel>
        <Input
          id={id}
          type="url"
          inputMode="url"
          autoComplete="url"
          value={address}
          placeholder={m.form_link_address_placeholder()}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? warningId : undefined}
          className="aria-invalid:border-warning aria-invalid:ring-warning/20"
          onChange={(event) => {
            setAddress(event.target.value);
            setInvalid(false);
          }}
        />
        {invalid ? (
          <p id={warningId} className="text-sm text-warning">
            {m.form_link_invalid()}
          </p>
        ) : null}
      </Field>
      <div className="flex justify-end gap-2">
        {existing === undefined ? null : (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              removeLink(editor, range);
              onDone();
            }}
          >
            {m.form_link_remove()}
          </Button>
        )}
        <Button type="submit">{m.form_link_save()}</Button>
      </div>
    </form>
  );
}
