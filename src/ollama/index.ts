import { $ } from "bun";
import { Ollama } from "ollama";

export const ollama = new Ollama();

// export function startOllamaServer() {
//   const ollamaProcess = spawn(["ollama", "serve"], {
//     detached: true,
//     stdio: "ignore",
//   });
// }

export async function testOllamaConnection(): Promise<boolean> {
  try {
    await ollama.ps();

    return true;
  } catch (error) {
    if (error instanceof Error) {
      return false;
    }

    return false;
  }
}
