import type { FocusEvent, MouseEvent } from "react";

/** Elements whose clicks are their own, not the card's. */
const CONTROLS =
  "button, input, select, textarea, a, label[for], [contenteditable='true']";

/** Inside the card itself, not a popover portaled out of it. */
const inCard = (e: MouseEvent | FocusEvent) =>
  e.currentTarget.contains(e.target as Node);

/**
 * Props that make an element a card (`<li {...card(select)}>`): a click on
 * it, off its controls, calls `onSelect`. With `focus`, keyboard focus inside
 * it (or a click into a field) does too.
 */
export function card(onSelect: () => void, opts?: { focus?: boolean }) {
  const onClick = (e: MouseEvent) => {
    if (inCard(e) && !(e.target as Element).closest(CONTROLS)) onSelect();
  };
  return {
    onClick,
    onFocus: opts?.focus
      ? (e: FocusEvent) => {
          const target = e.target as Element;
          if (inCard(e) && target.matches(":focus-visible")) onSelect();
        }
      : undefined,
  };
}
