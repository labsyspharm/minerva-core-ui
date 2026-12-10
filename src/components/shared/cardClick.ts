import type { FocusEvent, MouseEvent } from "react";

/** Elements whose clicks are their own, not the card's. */
const CONTROLS =
  "button, input, select, textarea, a, label[for], [contenteditable='true']";

/** Not from an inner card, nor a popover portaled out of this one. */
const onOwnCard = (e: MouseEvent | FocusEvent) =>
  (e.target as Element).closest("[data-card]") === e.currentTarget;

/**
 * Props that make an element a card (`<li {...card(select)}>`): a click on
 * it, off its controls, calls `onSelect`. Cards nest; the innermost wins.
 * With `focus`, keyboard focus inside it (or a click into a field) does too.
 * With `controls`, so does a click on its controls.
 */
export function card(
  onSelect: () => void,
  opts?: { focus?: boolean; controls?: boolean },
) {
  const onClick = (e: MouseEvent) => {
    if (!onOwnCard(e)) return;
    if (opts?.controls || !(e.target as Element).closest(CONTROLS)) onSelect();
  };
  return {
    "data-card": "",
    onClick,
    onFocus: opts?.focus
      ? (e: FocusEvent) => {
          const target = e.target as Element;
          if (onOwnCard(e) && target.matches(":focus-visible")) onSelect();
        }
      : undefined,
  };
}
