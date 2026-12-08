import { config } from "zod/v4/core";

export function disableZodEval(): void {
  config({ jitless: true });
}
