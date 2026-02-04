import { db } from "../../sqlite"

export function OllamaModelsPanel() {
  const modelsToPreview = db.getModels()

    return (
      <box 
        id="ollama-models" 
        height="auto" 
        borderStyle="rounded"
        title="[2] ollama models"
        titleAlignment="left" 
      >
        {modelsToPreview.map((model) => (
          <text>{model.name}</text>
        ))}
      </box>
    )
}