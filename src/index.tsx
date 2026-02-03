import { TextAttributes, type CliRendererConfig } from "@opentui/core";
import { render } from "@opentui/solid";
import { App } from "./app";
import { WebScraper } from "./web-scraper";

const config: CliRendererConfig = {
  exitOnCtrlC: true,
};

// render(() => <App />, config);
const s = new WebScraper();

const r = await s.getOllamaModelData({
  variants: true,
  page: 1,
  sort: 'popular'
})
console.log(r)