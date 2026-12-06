import { getExtensionField, getSchema } from "@tiptap/core";
import type { AnyExtension, InputRule } from "@tiptap/core";
import { bulletListInputRegex } from "@tiptap/extension-list";
import { Text } from "@tiptap/extension-text";
import { describe, expect, it } from "vitest";

import { NUMBERED_LIST_SHORTCUT } from "#/features/resume-form/constants";
import {
  BULLET_LIST_NODE,
  ORDERED_LIST_NODE,
} from "#/features/resume-form/fields/rich-text/rich-text-doc";
import {
  BULLET_LIST_NODES,
  TEXT_NODES,
} from "#/features/resume-form/fields/rich-text/rich-text-nodes";

function inputRules(nodes: AnyExtension[], name: string): InputRule[] {
  const schema = getSchema([...nodes, Text]);
  const extension = nodes.find((node) => node.name === name);
  if (!extension) {
    throw new Error(`No ${name} extension`);
  }
  const addInputRules = getExtensionField<() => InputRule[]>(
    extension,
    "addInputRules",
    {
      name: extension.name,
      options: extension.options,
      storage: extension.storage,
      type: schema.nodes[name],
    },
  );
  return addInputRules();
}

function finds(rules: InputRule[], text: string): boolean {
  return rules.some(
    (rule) => rule.find instanceof RegExp && rule.find.test(text),
  );
}

describe("numbered list shortcut", () => {
  it.each(["1. ", "1. "])("starts a list on %j", (text) => {
    expect(NUMBERED_LIST_SHORTCUT.test(text)).toBe(true);
  });

  it.each(["2. ", "2024. ", "10. ", "1) ", "1.", " 1. ", "x 1. "])(
    "leaves %j as text",
    (text) => {
      expect(NUMBERED_LIST_SHORTCUT.test(text)).toBe(false);
    },
  );
});

describe("bulleted list shortcut", () => {
  it.each(["- ", "* ", "+ "])("starts a list on %j", (text) => {
    expect(bulletListInputRegex.test(text)).toBe(true);
  });

  it.each(["-", "--", "a - ", "-x "])("leaves %j as text", (text) => {
    expect(bulletListInputRegex.test(text)).toBe(false);
  });
});

describe("list shortcuts in the editors", () => {
  it("start both kinds of list in text fields", () => {
    const bullets = inputRules(TEXT_NODES, BULLET_LIST_NODE);
    const numbers = inputRules(TEXT_NODES, ORDERED_LIST_NODE);
    expect(finds(bullets, "- ")).toBe(true);
    expect(finds(numbers, "1. ")).toBe(true);
    expect(finds(numbers, "2024. ")).toBe(false);
  });

  it("start nothing in the achievements list", () => {
    expect(inputRules(BULLET_LIST_NODES, BULLET_LIST_NODE)).toEqual([]);
  });
});
