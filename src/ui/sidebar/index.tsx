import { LocalModelsPanel } from "./local-models-panel";
import { OllamaModelsPanel } from "./ollama-models-panel";
import { StatusPanel } from "./status-panel";

export function SideBar() {
  return (
    <box id="side-bar" height="100%" width="15%">
      <StatusPanel />
      <LocalModelsPanel />
      <OllamaModelsPanel />
    </box>
  );
}
