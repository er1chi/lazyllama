import { useKeyboard } from "@opentui/solid";
import { useActivePaneContext } from "@/ui/context/active-pane-context";

import { BASE_FG, TEXT_MUTED, TITLE_ALIGNMENT } from "../themes/theme";
import { Pane } from "@/types";
import type { ScrollBoxRenderable } from "@opentui/core";



export function StatusPanel() {
    let ref: ScrollBoxRenderable | undefined;
    const [_p, setActivePane] = useActivePaneContext();

    useKeyboard((key) => {
      if(key.name === '1') {
        // TODO: focus.focusStatusPaneAndView(s)
        setActivePane({ pane: Pane.Status, ctx: undefined })
        ref?.focus()
      }
    })
    
    return (
      <scrollbox 
        ref={ref} 
        borderStyle="rounded" 
        title="[1] status" // TODO: Titles.Status
        height={3} 
        titleAlignment={TITLE_ALIGNMENT}
        borderColor={TEXT_MUTED}
        focusedBorderColor={BASE_FG}
      >
        <text>lazyllama</text>
      </scrollbox>
    )
}
