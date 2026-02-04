import { LocalModelsPanel } from "./local-models-panel";
import { OllamaModelsPanel } from "./ollama-models-panel";

export function SideBar() {
  return (
    <box 
      id="side-bar" 
      height="100%" 
      flexGrow={0.5}
    >
      <box 
        borderStyle="rounded"  
        title="[0] status"
        titleAlignment="left" 
      >
        <text>lazyllama</text>
      </box>

      <LocalModelsPanel />

      <OllamaModelsPanel />
    </box>
  );
}
