import { type RefObject, useEffect, useRef } from "react";

/**
 * Whether `target` is in a color picker. It is its own popover, so a click or
 * scroll there belongs to the picker, not to whatever menu opened it.
 */
export function isInColorPicker(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.closest("[data-minerva-color-picker]") !== null
  );
}

/** While `armed`, a mousedown outside every node calls `onDismiss`. A missing node does not. */
export function useClickOutside(
  armed: boolean,
  onDismiss: () => void,
  refs: readonly RefObject<HTMLElement | null>[],
): void {
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;
  const refsRef = useRef(refs);
  refsRef.current = refs;

  useEffect(() => {
    if (!armed) return;
    const onDoc = (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof Node)) return;
      if (isInColorPicker(target)) return;
      for (const ref of refsRef.current) {
        const node = ref.current;
        if (!node || node.contains(target)) return;
      }
      onDismissRef.current();
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [armed]);
}
