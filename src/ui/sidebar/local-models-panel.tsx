import { useKeyboard, useRenderer } from "@opentui/solid";
import { createEffect, createResource, createMemo, createSignal, For, Show } from "solid-js"
import { createStore } from "solid-js/store";
import { ollama } from "@/ollama"
import { useActivePaneContext } from "@/ui/context/active-pane-context";
import { useManualScroll } from "../hooks/use-manual-scroll";

import { BASE_FG, TEXT_MUTED, TITLE_ALIGNMENT } from "../themes/theme";
import { Pane } from "@/types";
import type { ScrollBoxRenderable } from "@opentui/core";
import type { ModelResponse } from "ollama";
import { createPromiseToast } from "../utils/create-promise-toast";
import { toast } from "@opentui-ui/toast";
import { useSelectedLocalModel } from "../context/selected-local-model";

export function LocalModelsPanel() {
  const r = useRenderer();
  const [ref, setRef] = createSignal<ScrollBoxRenderable | undefined>()
  const [p, setActivePaneStore] = useActivePaneContext()
  const [_s, setSelectedLocalModel] = useSelectedLocalModel();
  const { next, moveTo, store } = useManualScroll(ref)

  const [models, { refetch }] = createResource(
    async () => {
      return ollama.list()
        .then((d) => d.models)
        .catch(() => [])
    }
  )

  const [modelsPs, { refetch: refetchPs }] = createResource(
    async () => {
      return ollama.ps()
        .then((d) => d.models)
        .catch(() => [])
    }
  )

  useKeyboard((key) => {
    if (key.name === '2') {
      // TODO: focus.focusLocalModelPanel(s)
      setActivePaneStore({ pane: Pane.Local, ctx: undefined })
      ref()?.focus()
    }

    if (p.pane !== Pane.Local) return

    key.preventDefault();

    if (key.name === "up" || key.name === "k") moveTo(next(-1, models()?.length));
    if (key.name === "down" || key.name === "j") moveTo(next(1, models()?.length));

    if (key.name === 'return') {
      // focus.setChatView
      setActivePaneStore("pane", Pane.Main)
      setActivePaneStore('ctx', Pane.Chat)

      setSelectedLocalModel('name', getModelName(models(), store.selectedIdx))
    }

    if (key.sequence === 'R') {
      const modelName = getModelName(models(), store.selectedIdx)
      ollama.chat({ model: modelName,  })
    }

    if (key.sequence === 'D') {
      const modelName = getModelName(models(), store.selectedIdx)

      createPromiseToast(
        ollama.delete({ model: modelName }),
        {
          loading: "Deleting...",
          success: (s) => `Deleted`,
        }
      )

      refetch()
    }
  })

  createEffect(() => {
    r.on('update-local-models', () => refetch())
  })

  return (
    <box
      minHeight={3}
      maxHeight={10}
      flexDirection="column"
    >
      <scrollbox 
        id="local-models"
        ref={setRef}
        scrollbarOptions={{ visible: false }}
        height="auto"
        borderColor={TEXT_MUTED}
        focusedBorderColor={BASE_FG}
        title="[2] local models" // TODO: Titles.Local
        titleAlignment={TITLE_ALIGNMENT}
      >
        <Show
          when={models.state === 'ready'}
        >
          <Show
            when={models()?.length ?? 0 > 0}
            fallback={
              <text>Pull a model to get started!</text>
            }
          >
            <For
              each={models()}
              children={(m, idx) => {
                const current = createMemo(() => idx() === store.selectedIdx)

                return (
                  <box id={idx().toString()}>
                    <text style={{ fg: current() ? BASE_FG : TEXT_MUTED }}>{m.name}</text>
                  </box>
                )
              }}
            />
          </Show>
        </Show>
      </scrollbox>
    </box>
  )
}

function getModelName(models: ModelResponse[] | undefined, idx: number) {
  if(!models) return '';
  return models[idx]?.name ?? '';
}