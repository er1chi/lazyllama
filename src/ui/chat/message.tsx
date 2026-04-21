import type { Message } from "ollama";

export function Message(m: Message) {

  return (
    <box>
      <text>{m.content}</text>
    </box>
  )
}