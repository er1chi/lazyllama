// thank you, opencode source lmao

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
    if ((!idx && idx !== 0) || !ref) return;

    setStore("selectedIdx", idx);

    const CONTENT_OFFSET = 2;

    const target = ref()
      ?.getChildren()
      .find((c) => {
        return c.id === store.selectedIdx.toString();
      });

    if (!target) return;

    // @ts-expect-error
    const delY = target.y - ref()?.y;
    const h = ref()?.height ?? 0;
    const OFFSET = h - CONTENT_OFFSET;

    if (delY + CONTENT_OFFSET > h) {
      ref()?.scrollBy(delY + CONTENT_OFFSET - h);
    }
    if (delY < 1) {
      ref()?.scrollBy(delY - 1);
    }
  };

  return { next, moveTo, store, setStore };
}
