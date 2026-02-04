import { HTMLElement, parse } from "node-html-parser";

import { CssSelector } from "./types";
import { BASE_URL } from "../types";

import type { QueryParams } from "../ollama/types";
import type { Model, Variant } from "../sqlite/schema/model";
import type { IWebScraper } from "./types";

// TODO:
// don't just spam requests???
// might need some additional method for start up check
// fix all these dog try/catch and do it properly

// Keeps local data in sync with Ollama
// Only updates if no sqlite db exists, OR
// If there are recent updates to ollama.com
// Currently, this works on startup,
// lazyllama will check once, fetching first page of results, sorted by 'newest'
// and comparing the first list item, with the most recent updated entity in sqlite
// currently, if this check is true, then only first page is checked for potential updates
// *don't seem to be THAT many updates though also not the greatest solution*
class WebScraper implements IWebScraper {
  constructor() {}

  public async getOllamaModelData(
    opts: QueryParams,
  ): Promise<Model[] | Omit<Model, "variants">[]> {
    try {
      const partialModelList = await this.getPartialModelList(opts);

      if (!opts.variants) return partialModelList;

      const modelVariantMap = await this.getModelVariantMap(partialModelList);

      return this.mergeModelData(partialModelList, modelVariantMap);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(error.message);
      }

      console.error(error);
      throw error;
    }
  }

  private async getPartialModelList(opts: QueryParams) {
    try {
      const partialModelNodeList = await this.getPartialModelNodeList(opts);

      return this.mapPartialModelNodeDataToSchema(partialModelNodeList);
    } catch (error) {
      throw error;
    }
  }

  private mergeModelData(
    models: Omit<Model, "variants">[],
    variantMap: Record<string, Variant[]>,
  ): Model[] {
    return models.map((m) => ({
      ...m,
      variants: variantMap[m.name] || [],
    }));
  }

  private async getPartialModelNodeList(opts: QueryParams) {
    try {
      const nodes: HTMLElement[] = [];
      let page = opts.page === "all" ? 1 : opts.page;
      const max = opts.page === "all" ? 20 : opts.page + 1;
      const sort = opts.sort === "popular" ? "" : "newest";

      while (page < max) {
        const q = this.getSearchParameterQueryString(sort, page);

        console.log(
          "[WebScraper]",
          new Date().toISOString(),
          `fetching data with q: ${q}`,
        );

        const document = await this.documentFromUrl(`${BASE_URL}/search?${q}`);
        const modelListItemNodes = this.getAllModelListItems(document);

        if (!modelListItemNodes || modelListItemNodes.length === 0) {
          console.log(
            "[WebScraper]",
            new Date().toISOString(),
            `Scraped all paginated data, ending on page: ${modelListItemNodes.length === 0 ? page - 1 : page}`,
          );

          break;
        }

        page++;
        nodes.push(...modelListItemNodes);
      }

      return nodes;
    } catch (error) {
      throw error;
    }
  }

  private async getModelVariantMap(modelList: Omit<Model, "variants">[]) {
    try {
      const variantMap: Record<string, Variant[]> = {};

      if (modelList.length === 0) {
        console.log(
          "[WebScraper]",
          new Date().toISOString(),
          "Model list empty. Unable to fetch variants",
        );
      }

      for (const model of modelList) {
        console.log(
          "[WebScraper]",
          new Date().toISOString(),
          `Fetching model variant list for ${model.name}`,
        );

        const document = await this.documentFromUrl(`${model.hyperlink}/tags`);

        const modelVariantAnchorTags = this.getAllModelVariantAnchorNodes(
          document,
          model.name,
        );

        const variantDataListForModel = this.mapVariantNodeDataToSchema(
          modelVariantAnchorTags,
        );

        variantMap[model.name] = variantDataListForModel;
      }

      return variantMap;
    } catch (error) {
      throw error;
    }
  }

  private mapPartialModelNodeDataToSchema(
    nodeList: HTMLElement[],
  ): Omit<Model, "variants">[] {
    if (!nodeList || nodeList.length === 0) return [];

    return nodeList
      .map(
        (node): Omit<Model, "variants"> => ({
          name: this.getModelNameSpanTag(node)?.textContent ?? "",
          description: this.getModelDescriptionPTag(node)?.textContent ?? "",
          hyperlink: `${BASE_URL}${this.getModelHyperlinkAnchorTag(node)?.attributes.href}`,
          lastUpdated: new Date(
            this.getModelLastUpdatedSpanTag(node)?.attributes.title ??
              "invalid",
          ),
        }),
      )
      .filter((model) => !!model.name);
  }

  private mapVariantNodeDataToSchema(nodeList: HTMLElement[]): Variant[] {
    return nodeList.map((node): Variant => {
      const name = node.attributes.href?.split("/").at(-1) ?? "";
      const metadata = CssSelector.ModelVariantSizeAndCtxSpanTagFromParent(node)
        .trim()
        .split(" ")
        .filter((s) => s !== "");

      // cloud model
      if (metadata[3] === "context") {
        const context = metadata[2] ?? "";

        return {
          name,
          context,
        };
      }

      const size = metadata[2];
      const context = metadata[4] ?? "";

      return {
        name,
        size,
        context,
      };
    });
  }

  private getSearchParameterQueryString(sort: string, page: number) {
    const params = new URLSearchParams({
      o: sort,
      page: page.toString(),
    });

    params.forEach((v, key) => {
      if (!v) params.delete(key);
    });

    return params.toString();
  }

  private getAllModelListItems(document: HTMLElement) {
    return document.querySelectorAll(CssSelector.ModelListItem);
  }

  private getModelNameSpanTag(node: HTMLElement) {
    return node.querySelector(CssSelector.ModelNameSpanTag);
  }

  private getModelDescriptionPTag(node: HTMLElement) {
    return node.querySelector(CssSelector.ModelDescriptionPTag);
  }

  private getModelHyperlinkAnchorTag(node: HTMLElement) {
    return node.querySelector(CssSelector.ModelHyperlinkAnchorTag);
  }

  private getModelLastUpdatedSpanTag(node: HTMLElement) {
    return node.querySelector(CssSelector.ModelLastUpdatedSpanTag);
  }

  private getAllModelVariantAnchorNodes(document: HTMLElement, name: string) {
    return document.querySelectorAll(CssSelector.ModelVariantAnchorTag(name));
  }

  private async getHTMLForURL(url: string) {
    try {
      const res = await fetch(url);
      const html = await res.text();

      return html;
    } catch (error) {
      throw error;
    }
  }

  private htmlToDocument(html: string) {
    try {
      return parse(html);
    } catch (error) {
      throw error;
    }
  }

  private async documentFromUrl(url: string) {
    try {
      const html = await this.getHTMLForURL(url);
      return this.htmlToDocument(html);
    } catch (error) {
      throw error;
    }
  }
}

export const scraper = new WebScraper();
