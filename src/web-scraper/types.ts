import type { QueryParams } from "../ollama/types";
import type { Model } from "../sqlite/schema/model";
import type { HTMLElement } from "node-html-parser";

export interface IWebScraper {
  getOllamaModelData(
    opts: QueryParams,
  ): Promise<Model[] | Omit<Model, "variants">[]>;
}

export const CssSelector = {
  ModelListItem: "li[x-test-model]",
  ModelNameSpanTag: "span[x-test-search-response-title]",
  ModelDescriptionPTag: "p.break-words",
  ModelHyperlinkAnchorTag: "a",
  ModelLastUpdatedSpanTag: "span.flex.items-center:last-child",
  ModelVariantAnchorTag: (name: string) => `a.group[href*="${name}"]`,
  ModelVariantSizeAndCtxSpanTagFromParent: (node: HTMLElement) =>
    node.children[1]?.children[0]?.textContent ?? "",
};
