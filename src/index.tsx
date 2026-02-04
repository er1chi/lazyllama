import { render } from "@opentui/solid";
import { App } from "./app";

import type { CliRendererConfig } from "@opentui/core";

const config: CliRendererConfig = {
  exitOnCtrlC: true,
  targetFps: 30
};

render(() => <App />, config);