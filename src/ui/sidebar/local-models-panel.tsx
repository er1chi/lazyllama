import { useKeyboard } from "@opentui/solid";
import { createEffect, createResource, createMemo, createSignal, For, Show } from "solid-js"
import { createStore } from "solid-js/store";
import { ollama } from "@/ollama"
import { useActivePaneContext } from "@/ui/context/active-pane-context";
import { useManualScroll } from "../hooks/use-manual-scroll";

import { BASE_FG, TEXT_MUTED, TITLE_ALIGNMENT } from "../themes/theme";
import { Pane } from "@/types";
import type { ScrollBoxRenderable } from "@opentui/core";

export function LocalModelsPanel() {
  const [ref, setRef] = createSignal<ScrollBoxRenderable | undefined>()
  const [p, setActivePaneStore] = useActivePaneContext()
  const { next, moveTo, store } = useManualScroll(ref)

  const [models] = createResource(
    async () => {
      return ollama.list()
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
        borderStyle="rounded"  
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
                console.log("render", models())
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