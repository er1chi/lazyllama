import { Toaster } from "@opentui-ui/toast/solid";
import { ActivePaneContextProvider } from "@/ui/context/active-pane-context";
import { SelectedLocalModelProvider } from "@/ui/context/selected-local-model";
import { SelectedOllamaProvider } from "@/ui/context/selected-ollama-model";

import type { ParentProps } from "solid-js";

export function Providers(props: ParentProps) {
    return (
        <ActivePaneContextProvider>
            <SelectedLocalModelProvider>
                <SelectedOllamaProvider>
                    <Toaster
                        position="top-right"
                        stackingMode="single"
                        visibleToasts={3}
                        gap={1}
                    />
                    {props.children}
                </SelectedOllamaProvider>
            </SelectedLocalModelProvider>
            
        </ActivePaneContextProvider>
    )
}