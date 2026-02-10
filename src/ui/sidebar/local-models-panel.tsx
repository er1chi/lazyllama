import { useKeyboard } from "@opentui/solid";
import { createEffect, createMemo, createSignal, For, Show } from "solid-js"
import { createStore } from "solid-js/store";
import { ollama } from "@/ollama"
import { useActivePaneContext } from "@/ui/context/active-pane-context";

import { BASE_FG, TEXT_MUTED, TITLE_ALIGNMENT } from "../themes/theme";
import { Pane } from "@/types";
import type { ScrollBoxRenderable } from "@opentui/core";
import type { ModelResponse } from "ollama";



export function LocalModelsPanel() {
    let scrollContainerRef: ScrollBoxRenderable | undefined;
    const [p, setActivePaneStore] = useActivePaneContext()
    const [models, setModels] = createSignal<ModelResponse[]>([]);

    const [store, setStore] = createStore({
        selectedIdx: 0,
      });

    function move(d: number) {
    let next = store.selectedIdx + d;
    const len = models()?.length ?? null;
    if (len === null) return;

    if (next < 0) {
      next = len - 1;
      // scrollContainerRef?.scrollTo(model()?.variants?.length ?? 0)
    }
    if (next >= len) {
      next = 0;
      // scrollContainerRef?.scrollTo(0)
    }

    moveTo(next);
  }

  function moveTo(idx: number) {
    setStore("selectedIdx", idx);
    if (!scrollContainerRef) return;

    const CONTENT_OFFSET = 2;

    const target = scrollContainerRef.getChildren().find((child) => {
      return child.id === store.selectedIdx.toString();
    });

    if (!target) return;
    const delY = target.y - scrollContainerRef.y;
    const IS_OVERFLOW = true;
    const OFFSET = IS_OVERFLOW ? scrollContainerRef.height - CONTENT_OFFSET : 0;

    if (delY + CONTENT_OFFSET > scrollContainerRef.height) {
      scrollContainerRef.scrollBy(delY - (scrollContainerRef.height - OFFSET));
    }
    3;
    if (delY < 1) {
      scrollContainerRef.scrollBy(delY - 1);
    }
  }

    useKeyboard((key) => {
      if (key.name === '2') {
        // TODO: focus.focusLocalModelPanel(s)
        setActivePaneStore({ pane: Pane.Local, ctx: undefined })
        scrollContainerRef?.focus()
      }

      if (p.pane !== Pane.Local) return

      if (key.name === "up" || key.name === "k") move(-1);
      if (key.name === "down" || key.name === "j") move(1);
    })

    createEffect(() => {
      let cancelled = false
  
      const getLocalModels = async () => {
        const { models } = await ollama.list()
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
          ref={scrollContainerRef}
          scrollbarOptions={{ visible: false }}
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
            <For
              each={models()}
              children={(m, idx) => {
                const current = createMemo(() => idx() === store.selectedIdx)

                return (
                  <text style={{ fg: current() ? BASE_FG : TEXT_MUTED }}>{m.name}</text>
                )
                
              }}
            />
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