import { MainView } from "./components/main-view";
import { SideBar } from "./components/side-bar";

export function App() {
  return (
    <box
      id="container"
      flexDirection="row"
      justifyContent="space-between"
      alignItems="center"
    >
      <SideBar />
      <MainView />
    </box>
  );
}
