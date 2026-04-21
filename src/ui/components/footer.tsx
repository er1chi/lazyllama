import { Pane } from "@/types";
import {
  useActivePaneContext,
  type ActivePane,
} from "@/ui/context/active-pane-context";
import { useSelectedOllamaModel } from "@/ui/context/selected-ollama-model";

export function Footer() {
  const [store] = useActivePaneContext();

  return (
    <box
      flexDirection="row"
      alignItems="center"
      justifyContent="space-between"
      gap={1}
      paddingLeft={1}
    >
      {switchFooterCtx(store)}
    </box>
  );
}

function switchFooterCtx(store: ActivePane) {
  switch (store.pane) {
    case Pane.Welcome:
      return <WelcomeFooter />;
    case Pane.Status:
      return <StatusFooter />;
    case Pane.Local:
      return <LocalFooter />;
    case Pane.Chat:
      return <ChatFooter />;
    case Pane.Ollama:
      return <OllamaFooter />;
    case Pane.Main:
      switch (store.ctx) {
        case Pane.Ollama:
          return <OllamaFooter />;
        case Pane.Local:
          return <LocalFooter />;
        case Pane.Chat:
          return <ChatFooter />;
      }
  }
}

function WelcomeFooter() {
  return (
    <box>
      <text>welcome</text>
    </box>
  );
}

function StatusFooter() {
  return (
    <box>
      <text>status</text>
    </box>
  );
}

function OllamaFooter() {
  const x = useSelectedOllamaModel();
  // const k = keybindingsForOllama();
  return (
    <box>
      <text>
        Pull: P | R: Pull & Run | L: Pull & Launch | Quit: esc | More: M |
        Keybindings: ?{" "}
      </text>
    </box>
  );
}

function LocalFooter() {
  return (
    <box>
      <text>
        R: Run | D: Delete | S: Stop | L: Launch | Quit: esc | More: M |
        Keybindings: ?{" "}
      </text>
    </box>
  );
}

function ChatFooter() {
  return (
    <box>
      <text>chat</text>
    </box>
  );
}
