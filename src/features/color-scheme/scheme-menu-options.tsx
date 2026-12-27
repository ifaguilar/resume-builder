import { parseColorScheme } from "#/features/color-scheme/color-scheme";
import { COLOR_SCHEMES } from "#/features/color-scheme/constants";
import { SCHEME_OPTIONS } from "#/features/color-scheme/scheme-options";
import {
  setColorScheme,
  useColorScheme,
} from "#/features/color-scheme/use-color-scheme";
import { m } from "#/paraglide/messages.js";
import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "#/shared/components/ui/dropdown-menu";

export function SchemeMenuOptions() {
  return (
    <DropdownMenuRadioGroup
      aria-label={m.color_scheme_legend()}
      value={useColorScheme()}
      onValueChange={(next) => setColorScheme(parseColorScheme(next))}
    >
      {COLOR_SCHEMES.map((option) => {
        const { label, Icon } = SCHEME_OPTIONS[option];
        return (
          <DropdownMenuRadioItem key={option} value={option}>
            <Icon />
            {label()}
          </DropdownMenuRadioItem>
        );
      })}
    </DropdownMenuRadioGroup>
  );
}
