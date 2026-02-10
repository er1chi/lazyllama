import { useKeyboard, useRenderer } from "@opentui/solid";
import { onMount } from "solid-js";
import { db } from "@/sqlite";
import { scraper } from "@/web-scraper";
import { toast } from "@opentui-ui/toast/solid";
import { Providers } from "@/ui/components/providers";
import { MainView } from "@/ui/components/main-view";
import { SideBar } from "@/ui/sidebar";
import { Footer } from "@/ui/components/footer";

import type { Model } from "@/sqlite/schema/model";

// KEY_BINDINGS.focus_status_pane()

const KEY_BINDINGS = {
  status_pane: "1",
  local_models_pane: "2",
  ollama_models_pane: "3",
  main_pane: "4",
};

export function App() {
  const renderer = useRenderer();

  useKeyboard((key) => {
    if (key.name === "q") {
      // process.stdout.write("\x1bc");
      // process.exit(0);

      renderer.destroy();
    }

    if (key.name === "escape") {
      toast("clearing focus");
    }
  });

  const startup = async () => {
    // await testOllamaConnection();

    const localModels = db.getModels();

    // TODO: actual check
    if (localModels.length > 0) return;

    toast.loading("Out of Sync", {
      description: "Syncing model data with Ollama",
    });

    db.up();

    const models = await scraper.getOllamaModelData({
      page: 1,
      sort: "newest",
      variants: true,
    });

    const c = db.insertModels(models as unknown as Model[]);

    toast.info(`${c} rows inserted`);
  };


  // useKeybindings();
  onMount(async () => {
    // renderer.console.show();
    return;
    startup();
  });

  // onCleanup(() => {})

  return (
    <Providers>
      <box
        id="container"
        height="100%"
        flexDirection="row"
        justifyContent="space-between"
        alignItems="center"
      >
        <SideBar />
        <MainView />
      </box>
      <Footer />
    </Providers>
  );
}