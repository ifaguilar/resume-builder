import type { z } from "zod";

export type SchemaNode = z.core.JSONSchema.BaseSchema;

export function childrenOf(node: SchemaNode): SchemaNode[] {
  return [...Object.values(node.properties ?? {}), node.items]
    .flat()
    .filter((child) => typeof child === "object");
}
