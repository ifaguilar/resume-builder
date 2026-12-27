import { useResolvedColorScheme } from "#/features/color-scheme/use-color-scheme";
import { WIDE_QUERY } from "#/pages/landing/constants";
import editorDark from "#/pages/landing/images/editor-dark.webp";
import editorLight from "#/pages/landing/images/editor-light.webp";
import editorPhoneDark from "#/pages/landing/images/editor-phone-dark.webp";
import editorPhoneLight from "#/pages/landing/images/editor-phone-light.webp";
import { m } from "#/paraglide/messages.js";
import { useMediaQuery } from "#/shared/lib/use-media-query";

const DESKTOP = {
  light: editorLight,
  dark: editorDark,
  size: { width: 2880, height: 1800 },
};
const PHONE = {
  light: editorPhoneLight,
  dark: editorPhoneDark,
  size: { width: 1170, height: 2280 },
};

export function EditorPicture() {
  const scheme = useResolvedColorScheme();
  const picture = useMediaQuery(WIDE_QUERY) ? DESKTOP : PHONE;

  return (
    <img
      src={picture[scheme]}
      alt={m.landing_editor_alt()}
      {...picture.size}
      fetchPriority="high"
      className="w-full"
    />
  );
}
