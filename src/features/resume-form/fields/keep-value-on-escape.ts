import { ESCAPE_KEY } from "#/features/resume-form/constants";

type InputKeyDown = {
  key: string;
  currentTarget: Pick<Element, "hasAttribute">;
  preventBaseUIHandler: () => void;
};

export function keepValueOnEscape(event: InputKeyDown) {
  if (
    event.key === ESCAPE_KEY &&
    !event.currentTarget.hasAttribute("data-popup-open")
  ) {
    event.preventBaseUIHandler();
  }
}
