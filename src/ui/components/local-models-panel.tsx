import { createEffect, createSignal } from "solid-js"
import { ollama } from "../../ollama"
import type { ModelResponse } from "ollama";

export function LocalModelsPanel() {
    const [models, setModels] = createSignal<ModelResponse[]>([]);
   
    createEffect(async () => {
        const { models } = await ollama.ps()
        setModels(models)
    })

    return (
      <box 
        id="local-models" 
        height="auto"
        borderStyle="rounded"  
        title="[1] local models"
        titleAlignment="left" 
      >
        {models.length === 0 
            ? <text>Pull a model to get started!</text> 
            : <LocalList models={models()} />
        }
       
      </box>
    )
}

function LocalList({models}:{models: ModelResponse[]}) {
    return (
      <>{models.map((model) => (
        <text>
          {model.name}
        </text>))}
      </>
    )
}