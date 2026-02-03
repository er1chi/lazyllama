export function SideBar() {
  return (
    <box id="side-bar" flexGrow={0.5}>
      <box borderStyle="rounded">
        <text>lazyllama</text>
      </box>

      <box height="auto" id="local-models" borderStyle="rounded">
        <text>local models</text>
        <text enableLayout>[0] local models...</text>
      </box>

      <box height="auto" id="ollama-models" borderStyle="rounded">
        <text>ollama models</text>
      </box>
    </box>
  );
}
