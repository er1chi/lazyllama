export const BASE_URL = "https://ollama.com";

export type TPane = "main" | "status" | "chat" | "local" | "ollama" | "welcome";

export enum Pane {
  "Status" = "status",
  "Local" = "local",
  "Ollama" = "ollama",
  "Chat" = "chat",
  "Main" = "main",
  "Welcome" = "welcome",
}

export enum APP_EVENTS {
  "UPDATE_LOCAL_MODELS" = "update-local-models",
}
