
import { useKeyboard } from "@opentui/solid";
import { createMemo, For, Show } from "solid-js";
import { createStore } from "solid-js/store";
import { db } from "@/sqlite";
import { useSelectedOllamaModel } from "@/ui/context/selected-ollama-model";
import { useActivePaneContext } from "@/ui/context/active-pane-context";

import { Pane } from "@/types";
import { BASE_FG, TEXT_MUTED, TITLE_ALIGNMENT } from "@/ui/themes/theme";
import type { ScrollBoxRenderable } from "@opentui/core";

export function OllamaModelsPanel() {
  let ref: ScrollBoxRenderable | undefined;
  const [activePaneStore, setActivePaneStore] = useActivePaneContext();
  const [m, setSelectedOllamaModel] = useSelectedOllamaModel();

  const modelsfromDb = db.getModels()
  const memoizedModels = createMemo(() => modelsfromDb)

  const [store, setStore] = createStore({
    selectedIdx: 0,
  })

  // TODO: extract move(d: number, arr: object[])
  function move(d: number) {
    let next = store.selectedIdx + d

    if(next < 0) {
      next = memoizedModels().length - 1
      ref?.scrollTo(memoizedModels().length)
    }
    if(next >= memoizedModels().length) {
      next = 0
      ref?.scrollTo(0)
    }

    moveTo(next)
  }

  // TODO: extract 
  function moveTo(idx: number) {
    setStore('selectedIdx', idx)
    if(!ref) return

    const CONTENT_OFFSET = 2

    const target = ref.getChildren().find((child) => {
      return child.id === (store.selectedIdx).toString()
    })

    if(!target) return
    const delY = target.y - ref.y
    const IS_OVERFLOW = true;
    const OFFSET = IS_OVERFLOW ? ref.height - CONTENT_OFFSET : 0

    if (delY + CONTENT_OFFSET > ref.height) {
      ref.scrollBy(delY - (ref.height - OFFSET))
    }3
    if (delY < 1) {
      ref.scrollBy(delY - 1)
    }
  }

  useKeyboard((key) => {
    if (!ref) return;

    if (key.name === "3") {
      // TODO: focus.focusOllamaModelPanel(s)
      setActivePaneStore({ pane: Pane.Ollama, ctx: Pane.Ollama })
      ref.focus();
      return;
    }

    if (activePaneStore.pane !== Pane.Ollama) return

    if(key.name === 'up' || key.name ==='k') move(-1)
    if(key.name === 'down' || key.name ==='j') move(1)
    if(key.name === 'pageup') move(-10)
    if(key.name === 'pagedown') move(10)
    if(key.name === 'home') moveTo(0)
    if(key.name === 'end') moveTo(memoizedModels().length - 1)

    if(key.name === 'return') {
       setSelectedOllamaModel({  name: memoizedModels()[store.selectedIdx]?.name ?? ''})
       // TODO: focus.focusOllamaModelView(s)
       setActivePaneStore({
        pane: Pane.Main,
        ctx: Pane.Ollama
       })
    }
  });

  return (
    <box>
      <scrollbox
        id="ollama-models"
        ref={(r: ScrollBoxRenderable) => (ref = r)}
        scrollbarOptions={{ visible: false }}
        width="100%"
        borderStyle="rounded"
        borderColor={TEXT_MUTED}
        focusedBorderColor={BASE_FG}
        title="[3] ollama models" // TODO: Titles.Ollama
        titleAlignment={TITLE_ALIGNMENT}
      >
        <Show
          when={memoizedModels().length > 0}
          fallback={<text>Hit 'insert_keybind' to sync with available ollama models!</text>}
        >
          <For each={memoizedModels()} children={(model, idx) => {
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

  // return (
  //   <ScrollablePane
  //     title=""
  //     items={items()}
  //   />
  // )
}
