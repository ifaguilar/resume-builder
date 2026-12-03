import { APP_NAME, LOGOMARK_URL } from "#/shared/constants";

export function BrandLockup() {
  return (
    <span className="flex items-center gap-2 text-lg leading-none font-semibold tracking-tight">
      <img src={LOGOMARK_URL} alt="" className="size-8 shrink-0" />
      {APP_NAME}
    </span>
  );
}
