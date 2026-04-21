
import { useKeyboard } from "@opentui/solid";
import { createMemo, createResource, createSignal, For, onCleanup, Show } from "solid-js";
import { db } from "@/sqlite";
import { useSelectedOllamaModel } from "@/ui/context/selected-ollama-model";
import { useActivePaneContext } from "@/ui/context/active-pane-context";
import { useManualScroll } from "../hooks/use-manual-scroll";

import { Pane } from "@/types";
import { BASE_FG, TEXT_MUTED, TITLE_ALIGNMENT } from "@/ui/themes/theme";
import { ScrollBoxRenderable } from "@opentui/core";

export function OllamaModelsPanel() {
  const [ref, setRef] = createSignal<ScrollBoxRenderable | undefined>()
  const [activePaneStore, setActivePaneStore] = useActivePaneContext();
  const [m, setSelectedOllamaModel] = useSelectedOllamaModel();
  const { next, moveTo, store, setStore } = useManualScroll(ref);

  const [models] = createResource(() => db.getModels(), { initialValue: [] })
  const len = models()?.length ?? 0;

  useKeyboard((key) => {
    if (key.name === "3") {
      // TODO: focus.focusOllamaModelPanel(s)
      setActivePaneStore({ pane: Pane.Ollama, ctx: Pane.Ollama })
      ref()?.focus();
      return;
    }

    if (activePaneStore.pane !== Pane.Ollama) return

    key.preventDefault();
    // key.stopPropagation();

    if(key.name === 'up' || key.name ==='k') moveTo((next(-1, len)))
    if(key.name === 'down' || key.name ==='j') moveTo((next(1, len)))
    if(key.name === 'pageup') moveTo((next(-10, len)))
    if(key.name === 'pagedown') moveTo((next(10, len)))
    if(key.name === 'home') moveTo(0)
    if(key.name === 'end') moveTo(len - 1)

    if(key.name === 'return') {
       setSelectedOllamaModel({  name: models()[store.selectedIdx]?.name ?? ''})
       // TODO: focus.focusOllamaModelView(s)
       setActivePaneStore({
        pane: Pane.Main,
        ctx: Pane.Ollama
       })
    }
  });

  onCleanup(() => {
    setStore('selectedIdx', 0)
  })

  return (
    <box>
      <scrollbox
        id="ollama-models"
        ref={setRef}
        scrollbarOptions={{ visible: false }}
        width="100%"
        borderColor={TEXT_MUTED}
        focusedBorderColor={BASE_FG}
        title="[3] ollama models" // TODO: Titles.Ollama
        titleAlignment={TITLE_ALIGNMENT}
      >
        <Show
          when={models().length > 0}
          fallback={<text>Hit 'insert_keybind' to sync with available ollama models!</text>}
        >
          <For each={models()} children={(model, idx) => {
            const current = createMemo(() => store.selectedIdx === idx())
          
              return (
                <box id={idx().toString()}>
                  <text style={{fg: current() ? BASE_FG : TEXT_MUTED}}>{model.name}</text>
                </box>
              )
            }} 
          />
        </Show>
      </scrollbox>
    </box>
  );
}
