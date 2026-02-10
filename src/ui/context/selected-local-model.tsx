import { createSimpleContext } from "@/ui/utils/create-simple-context";
import type { SelectedModel } from "./types";

export const { provider: SelectedLocalModelProvider, use: useSelectedLocalModel } = createSimpleContext<SelectedModel>({
    name: 'local-model',
    init: { name: '' }
})