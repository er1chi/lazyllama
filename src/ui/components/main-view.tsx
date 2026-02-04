export function MainView() {
  return (
    <box
      id="main"
      height="100%"
      flexGrow={1}
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      borderStyle="rounded"
      title="[3] main"
      titleAlignment="left"
    >
      <text>{`
⠀⢰⡏⢹⡆⠀⠀⠀⢰⡏⢹⡆
⠀⢸⡇⣸⡷⠟⠛⠻⢾⣇⣸⡇⠀
⢠⡾⠛⠉⠁⠀⠀⠀⠈⠉⠛⢷⡄
⣿⠀⢀⣄⢀⣠⣤⣄⡀⣠⡀⠀⣿
⢻⣄⠘⠋⡞⠉⢤⠉⢳⠙⠃⢠⡿
⣼⠃⠀⠀⠳⠤⠬⠤⠞⠀⠀⠘⣷
⢿⡄⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⡿
⢸⡟⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸⡇
⢸⡅⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⡿
      `}</text>
      <text>Lazy Llama v0.0.0</text>
      <text>Press any key to continue...</text>
    </box>
  );
}
