import { useKeyboard } from "@opentui/solid";
import { createEffect, createSignal, Show } from "solid-js"
import { ollama } from "@/ollama"
import { useActivePaneContext } from "@/ui/context/active-pane-context";

import { BASE_FG, TEXT_MUTED, TITLE_ALIGNMENT } from "../themes/theme";
import { Pane } from "@/types";
import type { ScrollBoxRenderable } from "@opentui/core";
import type { ModelResponse } from "ollama";


export function LocalModelsPanel() {
    let ref: ScrollBoxRenderable | undefined
    const [_p, setActivePaneStore] = useActivePaneContext()
    const [models, setModels] = createSignal<ModelResponse[]>([]);

    useKeyboard((key) => {
      if (key.name === '2') {
        // TODO: focus.focusLocalModelPanel(s)
        setActivePaneStore({ pane: Pane.Local, ctx: undefined })
        ref?.focus()
      }
    })

    createEffect(() => {
      let cancelled = false
  
      const getLocalModels = async () => {
        const { models } = await ollama.ps()
        if (!cancelled) setModels(models)
      }
      getLocalModels()

      return () => { cancelled = true }
    })

    return (
      <box
        minHeight={3}
        maxHeight={10}
        flexDirection="column"
      >
        <scrollbox 
          id="local-models"
          ref={ref}
          height="auto"
          borderStyle="rounded"  
          borderColor={TEXT_MUTED}
          focusedBorderColor={BASE_FG}
          title="[2] local models" // TODO: Titles.Local
          titleAlignment={TITLE_ALIGNMENT}
        >
          <Show
            when={models().length > 0}
            fallback={
              <text>Pull a model to get started!</text>
            }
          >
            <LocalList models={models()} />
          </Show>
        </scrollbox>
      </box>
      
    )
}

// TODO: 'scrolling' support and then refactor that feature
function LocalList({models}:{models: ModelResponse[]}) {
    return (
      <>{models.map((model) => (
        <text>
          {model.name}
        </text>))}
      </>
    )
}