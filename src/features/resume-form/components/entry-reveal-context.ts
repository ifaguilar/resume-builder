import { createContext } from "react";

export type EntryRevealers = Map<string, (index: number) => void>;

export const EntryRevealContext = createContext<EntryRevealers | null>(null);
