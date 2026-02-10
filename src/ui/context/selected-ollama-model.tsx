import { createSimpleContext } from "../utils/create-simple-context";
import type { SelectedModel } from "./types";

 export const { provider: SelectedOllamaProvider, use: useSelectedOllamaModel } = createSimpleContext<SelectedModel>({
    name: 'ollama-model',
    init: { name: '' }
})