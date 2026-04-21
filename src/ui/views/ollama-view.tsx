import { ScrollBoxRenderable, TextAttributes } from "@opentui/core";
import { useKeyboard, useRenderer } from "@opentui/solid";
import { toast } from "@opentui-ui/toast";
import { createMemo, createResource, createSignal, For, Show } from "solid-js";
import { useSelectedOllamaModel } from "../context/selected-ollama-model";
import { useActivePaneContext } from "../context/active-pane-context";
import { useManualScroll } from "../hooks/use-manual-scroll";

import { db } from "../../sqlite";
import { ollama } from "../../ollama";

import { Pane } from "../../types";
import { BASE_FG, TEXT_MUTED } from "../themes/theme";
import { ollamaViewKeybinds } from "../keybindings/keybindings";
import type { Model } from "../../sqlite/schema/model";
import { createPromiseToast } from "../utils/create-promise-toast";

const NAME_COLUMN_WIDTH = "80%";
const SIZE_COLUMN_WIDTH = "10%";
const CTX_COLUMN_WIDTH = "10%";

export function OllamaView() {
  const r = useRenderer()
  const [ref, setRef] = createSignal<ScrollBoxRenderable | undefined>()
  const [ollamaStore] = useSelectedOllamaModel();
  const [activePaneStore] = useActivePaneContext();
    const { next, moveTo, store } = useManualScroll(ref)

  const [model] = createResource(() => db.getModelByName(ollamaStore.name))
  const len = model()?.variants.length

  function getVariant(model: Model | undefined): string | undefined {
    return model?.variants[store.selectedIdx]?.name
  }

  useKeyboard((key) => {
    if (
      activePaneStore.pane !== Pane.Main &&
      activePaneStore.ctx !== Pane.Ollama
    )
      return;

    key.preventDefault();

    if (key.name === "up" || key.name === "k") moveTo(next(-1, len));
    if (key.name === "down" || key.name === "j") moveTo(next(1, len));

    // best alternative to no global useKeyboard/binding
    // const { pull } = keybindings.ollama
    // if ( key.sequence === pull.sequence )
    // toast.promise(pull.handler({ model: variant }))

    // OR: const { register } = keybindings.ollama
    // register(key)
    // pull.register(key, () => pull.handler(variant))

    // const { pull, registerAll } = ollamaViewKeybinds
    // pull.register(key, model()?.variants[store.selectedIdx]?.name)
    
    if (key.sequence === 'P') {
      const variant = getVariant(model())

      if (!variant) {
        return toastNoModel()
      }
      

      createPromiseToast(
        ollama.pull({ model: variant }),
        {
          loading: `Pulling ${variant}`,
          success: (s) => {
            r.emit('update-local-models')
            return s.status
          },
        }
      )
    }


    // TODO: eventual local check before pull and run? idk if needed or not
    if (key.sequence === 'R') {
      const variant = getVariant(model())

      if (!variant) {
        return toastNoModel()
      }

      toast.loading(`Pulling ${variant}`)
      try {
        ollama.pull({ model: variant })
      } catch (error) {
        if (error instanceof Error) toast.error(error.message)
        toast.error('there was an issue')
      }

      // ollama.
      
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
        <scrollbox ref={setRef} scrollbarOptions={{ visible: false }}>
          <Show when={model()?.variants?.length ?? 0 > 0}>
            <box flexDirection="column">
              <box flexDirection="row">
                <box width={NAME_COLUMN_WIDTH}>
                  <text attributes={TextAttributes.UNDERLINE}>name</text>
                </box>
                <box width={SIZE_COLUMN_WIDTH}>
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
                          <text style={{ fg: current() ? BASE_FG : TEXT_MUTED }}>{v.size || 'cloud'}</text>
                        </box>
                        <box alignItems="flex-start" width={CTX_COLUMN_WIDTH}>
                          <text style={{ fg: current() ? BASE_FG : TEXT_MUTED }}>{v.context}</text>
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

function toastNoModel() {
  toast.error("Something went wrong", {
    description: "Could not pull model. Try again later.",
  });
}