import { useKeyboard } from "@opentui/solid";
import { createEffect } from "solid-js";
import { useActivePaneContext } from "@/ui/context/active-pane-context";
import { WelcomeView } from "./welcome-view";
import { StatusView } from "./status-view";

import { Pane } from "@/types";
import type { ScrollBoxRenderable } from "@opentui/core";
import type { Ref } from 'solid-js'
import type { ActivePane } from '@/ui/context/active-pane-context'
import { OllamaView } from "./ollama-view";
import { LocalView } from "./local-view";
import { ChatView } from "./chat-view";

export function MainView() {
  let mainContainerRef: Ref<ScrollBoxRenderable> | undefined;
  const [store, setActivePane] = useActivePaneContext();

  useKeyboard((key) => {
    if (key.name === "4") {
      // focus.
      setActivePane('pane', Pane.Main)
      // @ts-expect-error
      mainContainerRef?.focus();
    }
  });

  // TODO: me no like
  createEffect(() => {
    if (store.pane === Pane.Main) {
      // @ts-expect-error wow
      mainContainerRef?.focus();
    }
  });

  return (
    <scrollbox
      id="main"
      ref={mainContainerRef}
      scrollbarOptions={{ visible: false }}
      height="100%"
      width="60%"
      flexGrow={1}
      borderColor="#91989C"
      focusedBorderColor="#f4f4f4"
      title="[4] main"
      titleAlignment="left"
    >
      <box
        height="100%"
        width="100%"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
      >
        {switchViewContext(store)}
      </box>
    </scrollbox>
  );
}

function switchViewContext(p: ActivePane) {
  switch (p.pane) {
    case Pane.Welcome:
      return <WelcomeView />;
    case Pane.Ollama:
      return <WelcomeView />;
    case Pane.Local:
      return <WelcomeView />;
    case Pane.Status:
      return <StatusView />;
    case Pane.Main:
      switch (p.ctx) {
        case Pane.Ollama:
          return <OllamaView />;
        case Pane.Local:
          return <LocalView />;
        case Pane.Chat:
          return <ChatView />;
        default:
          <WelcomeView />;
      }
  }
}