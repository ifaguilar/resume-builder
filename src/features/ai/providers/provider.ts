import type { KeyProblem } from "#/features/ai/key-problem";

export type AiProvider = {
  id: string;
  name: string;
  company: string;
  product: string;
  logo: { url: string; singleColour: boolean };
  console: string;
  keyUrl: string;
  limitUrl: string;
  baseUrl: string;
  model: string;
  keyPrefixes: readonly string[];
  headers: (key: string) => Record<string, string>;
  keyProblem: (status: number, body: unknown) => KeyProblem;
  notice: {
    warning: boolean;
    title: () => string;
    paragraphs: readonly (() => string)[];
  };
};
