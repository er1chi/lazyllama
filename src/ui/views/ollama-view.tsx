import { TextAttributes, type ScrollBoxRenderable } from "@opentui/core";
import { useKeyboard } from "@opentui/solid";
import { toast } from "@opentui-ui/toast";
import { createStore } from "solid-js/store";
import { createMemo, For, Show } from "solid-js";
import { useSelectedOllamaModel } from "../context/selected-ollama-model";
import { useActivePaneContext } from "../context/active-pane-context";
import { db } from "../../sqlite";
import { ollama } from "../../ollama";

import { Pane } from "../../types";
import { BASE_FG, TEXT_MUTED } from "../themes/theme";

const NAME_COLUMN_WIDTH = "80%";
const SIZE_COLUMN_WIDTH = "10%";
const CTX_COLUMN_WIDTH = "10%";

export function OllamaView() {
  let scrollContainerRef: ScrollBoxRenderable | undefined;
  const [ollamaStore] = useSelectedOllamaModel();
  const [activePaneStore] = useActivePaneContext();

  const [store, setStore] = createStore({
    selectedIdx: 0,
  });

  const model = createMemo(() => db.getModelByName(ollamaStore.name));

  function move(d: number) {
    let next = store.selectedIdx + d;
    const len = model()?.variants?.length ?? null;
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
    // TODO: needs to be refactored
    if (
      activePaneStore.pane !== Pane.Main &&
      activePaneStore.ctx !== Pane.Ollama
    )
      return;

    if (key.name === "up" || key.name === "k") move(-1);
    if (key.name === "down" || key.name === "j") move(1);

    if (key.sequence === 'P') {
      const variant = model()?.variants[store.selectedIdx]?.name;

      if (!variant) {
        toast.error("Something went wrong", {
          description: "Could not pull model. Try again later.",
        });

        return;
      }

      const x = toast.promise(ollama.pull({ model: variant }), {
        loading: `Pulling ${variant}...`,
        success: (s) => s.status,
        error: (e) => {
          if (e instanceof Error) {
            return e.message
          }
          return ``
        },
      });
    }
  });

  return (
    <Show
      when={!!model()}
      fallback={
        <box>
          <text>Select a model to get started</text>
        </box>
      }
    >
      <box flexDirection="column" gap={1} width="90%">
        {/* TODO: TS config broken making me do this? model()?.x with <Show when={...} /> is used above */}
        <text attributes={TextAttributes.UNDERLINE}>{model()?.name}</text>
        <text marginTop={1}>{model()?.description}</text>
        <text attributes={TextAttributes.UNDERLINE}>variants:</text>
        <scrollbox ref={scrollContainerRef} scrollbarOptions={{ visible: false }}>
          <Show when={model()?.variants?.length ?? 0 > 0}>
            <box flexDirection="column">
              <box flexDirection="row">
                <box width={NAME_COLUMN_WIDTH}>
                  <text attributes={TextAttributes.UNDERLINE}>name</text>
                </box>
                <box width={SIZE_COLUMN_WIDTH}>
                  {/* this is off by a pixel or two but i cant psuedo-css-jitsu it over */}
                  {/* 
                    *   size
                    *  75GB
                  */}
                  <text attributes={TextAttributes.UNDERLINE}>size</text> 
                </box>
                <box width={CTX_COLUMN_WIDTH}>
                  <text attributes={TextAttributes.UNDERLINE}>context</text>
                </box>
              </box>
              <For
                each={model()?.variants}
                children={(v, idx) => {
                  const current = createMemo(() => idx() === store.selectedIdx);
                  return (
                    <box id={idx().toString()} flexDirection="column">
                      <box flexDirection="row" gap={1} height={1}>
                        <box width={NAME_COLUMN_WIDTH}>
                          <text
                            style={{ fg: current() ? BASE_FG : TEXT_MUTED }}
                          >
                            {v.name}
                          </text>
                        </box>
                        <box alignItems="flex-start" width={SIZE_COLUMN_WIDTH}>
                          <text>{v.size}</text>
                        </box>
                        <box alignItems="flex-start" width={CTX_COLUMN_WIDTH}>
                          <text>{v.context}</text>
                        </box>
                      </box>
                    </box>
                  );
                }}
              />
            </box>
          </Show>
        </scrollbox>
      </box>
    </Show>
  );
}