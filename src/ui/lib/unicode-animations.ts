import spinners from "unicode-animations";

export function getSpinnerProperties(name: keyof typeof spinners) {
  return {
    frames: spinners[name].frames.map((s) => s),
    interval: spinners[name].interval,
  };
}
