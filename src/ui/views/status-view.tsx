import { WelcomeView } from "./welcome-view";

export function StatusView() {
  return (
    <box>
      <WelcomeView />
      <text>© {new Date().getFullYear()} Eric Chi</text>
      <text>
        Raise an issue:{" "}
        <a href="https://github.com/0xcire/lazyllama/issues">Issues</a>
      </text>
    </box>
  );
}