import { createResource } from "solid-js";
import { ollama } from "../../ollama";

export function WelcomeView() {
  const [version] = createResource(
    async () => ollama.version()
      .then((d) => d.version)
      .catch(() => '')
  )
  return (
    <>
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
      <ascii_font text="Lazy Llama" />
      <text>Running Ollama v.{version}</text>
    </>
  );
}