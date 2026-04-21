import type { TextareaRenderable } from "@opentui/core";

export function ChatInput() {
    let ref: TextareaRenderable | undefined;

    return (
        <textarea ref={ref} placeholder={'Type here'} id="user-prompt"></textarea>
    )
}