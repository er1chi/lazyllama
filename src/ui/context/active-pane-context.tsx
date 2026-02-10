import { Pane, type TPane } from "@/types";
import { createSimpleContext } from "@/ui/utils/create-simple-context";
import type { SetStoreFunction } from "solid-js/store";

export interface ActivePane {
  pane: TPane;
  ctx?: Pane.Local | Pane.Ollama | Pane.Chat;
}

export const {
  provider: ActivePaneContextProvider,
  use: useActivePaneContext,
} = createSimpleContext<ActivePane>({
  name: "active-pane",
  init: {
    pane: Pane.Welcome,
  },
});

export interface IFocusHelpers {
  focusStatusPanelAndView(s: SetStoreFunction<ActivePane>): void
  statusFooterCtx(s: SetStoreFunction<ActivePane>): void

  focusLocalModelPanel(s: SetStoreFunction<ActivePane>): void
  focusLocalModelView(s: SetStoreFunction<ActivePane>): void
  localModelFooterCtx(s: SetStoreFunction<ActivePane>): void

  focusOllamaModelPanel(s: SetStoreFunction<ActivePane>): void
  focusOllamaModelView(s: SetStoreFunction<ActivePane>): void
  ollamaModelFooterCtx(s: SetStoreFunction<ActivePane>): void
}

// export const focus: IFocusHelpers = {
//   focusStatusPaneAndView(s) {
    
//   },
// };
