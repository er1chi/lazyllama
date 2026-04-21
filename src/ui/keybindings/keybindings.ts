import { toast } from "@opentui-ui/toast";
import type { KeyEvent } from "@opentui/core";
import { ollama } from "../../ollama";
import { createPromiseToast } from "../utils/create-promise-toast";

const KEY_BINDINGS = {
  focus_status_pane: "1",
  focus_local_models_pane: "2",
  ollama_models_pane: "3",
  main_pane: "4",

  pull_ollama_model: "P",
};

KEY_BINDINGS.pull_ollama_model;

export interface IKeyBindings {}

export class KeyBindings implements IKeyBindings {
  public run(): { name?: string; sequence?: string; handler: () => void } {
    return {
      sequence: "R",
      handler: () => {},
    };
  }
}

interface Keybind {
  //   sequence: string;
  register: (key: KeyEvent, variant: string | undefined) => void;
  handler: (variant: string | undefined) => void;
}

interface KeyBinds {
  pull: Keybind;
}

const j = new KeyBindings();
const run = j.run();
if ("" === run.sequence) {
  run.handler();
}

export const ollamaViewKeybinds: KeyBinds = {
  pull: {
    register(k, v) {
      if (k.sequence === KEY_BINDINGS.pull_ollama_model) {
        this.handler(v);
      }
    },
    handler(variant) {
      if (!variant) {
        toast.error("Something went wrong", {
          description: "Could not pull model. Try again later.",
        });

        return;
      }

      createPromiseToast({
        promise: ollama.pull({ model: variant }),
        loading: `Pulling ${variant}`,
        success: "Success",
      });
    },
  },
};
