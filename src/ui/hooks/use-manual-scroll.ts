import { createStore } from "solid-js/store";

import type { ScrollBoxRenderable } from "@opentui/core";
import type { Accessor } from "solid-js";

export function useManualScroll(
  ref: Accessor<ScrollBoxRenderable | undefined>,
) {
  const [store, setStore] = createStore({
    selectedIdx: 0,
  });

  const next = (delta: number, len: number | undefined) => {
    if (!len) return;
    console.log(ref());

    let next = store.selectedIdx + delta;

    if (next < 0) {
      next = len - 1;
      ref()?.scrollTo(len);
    }
    if (next >= len) {
      next = 0;
      ref()?.scrollTo(0);
    }

    return next;
  };

  const moveTo = (idx: number | undefined) => {
    console.log(idx);
    console.log("ref", ref());
    if ((!idx && idx !== 0) || !ref) return;

    setStore("selectedIdx", idx);

    const CONTENT_OFFSET = 3;

    const target = ref()
      ?.getChildren()
      .find((c) => {
        return c.id === store.selectedIdx.toString();
      });

    console.log("target", target?.y);

    if (!target) return;

    // @ts-expect-error
    const delY = target.y - ref()?.y;
    const IS_OVERFLOW = true;
    const h = ref()?.height ?? 0;
    const OFFSET = IS_OVERFLOW ? h - CONTENT_OFFSET : 0;
    console.log(delY + CONTENT_OFFSET, h);

    console.log("ooo");
    if (delY + CONTENT_OFFSET > h) {
      ref()?.scrollBy(delY - (h - OFFSET));
    }
    if (delY < 1) {
      ref()?.scrollBy(delY - 1);
    }
  };

  return { next, moveTo, store };
}
