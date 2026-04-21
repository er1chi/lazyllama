import { createEffect, createSignal, type ParentProps } from "solid-js";
import spinners from "unicode-animations";

export type SpinnerName = keyof typeof spinners;

export function Spinner({ children, name = 'braille' }: ParentProps & { name: SpinnerName }) {
    const [frame, setFrame] = createSignal(0);
    const s = spinners[name]

    createEffect(() => {
        const timer = setInterval(
            () => setFrame(f => (f + 1) % s.frames.length),
            s.interval
        )

        return () => clearInterval(timer)
    })

    return <text>{s.frames[frame()]} {children}</text>
}