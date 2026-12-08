import { createContext } from "react";

import type { FieldGains } from "#/features/resume-form/completeness";

export const FieldGainsContext = createContext<FieldGains>(new Map());
