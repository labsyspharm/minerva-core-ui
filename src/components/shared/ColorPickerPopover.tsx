import { type HsvaColor, hsvaToRgba, rgbaToHsva } from "@uiw/color-convert";
import Hue from "@uiw/react-color-hue";
import Saturation from "@uiw/react-color-saturation";
import { type RefObject, useState } from "react";
import { AnchoredPopover } from "@/components/shared/AnchoredPopover";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import CloseIcon from "@/components/shared/icons/close.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import type { Color } from "@/lib/stores/documentSchema";
import styles from "./ColorPickerPopover.module.css";

/**
 * A color picker: chevron, hue, white and close share one row; the
 * chevron's More colors adds saturation and value under it. It opens on
 * `color` and reports each pick. On its own in a popover's panel (a row's
 * "⋯"); ColorPickerPopover puts it under a button.
 */
export function ColorPicker(props: {
  color: Color;
  onChange: (rgb: Color) => void;
  onClose: () => void;
}) {
  // Its own, so white keeps the hue it had.
  const [hsva, setHsva] = useState(() => {
    const { r = 0, g = 0, b = 0 } = props.color;
    return rgbaToHsva({ r, g, b, a: 1 });
  });
  const [expanded, setExpanded] = useState(false);
  const { h, s, v } = hsva;
  const pick = (next: HsvaColor) => {
    setHsva(next);
    const { r, g, b } = hsvaToRgba(next);
    props.onChange({ r, g, b });
  };
  return (
    <div className={styles.picker}>
      <div className={styles.hueRow}>
        <button
          type="button"
          className={cx(
            minervaTheme.bare,
            minervaTheme.focusRing,
            styles.iconButton,
          )}
          aria-expanded={expanded}
          title={expanded ? "Fewer colors" : "More colors"}
          onClick={() => setExpanded(!expanded)}
        >
          <ChevronIcon direction={expanded ? "down" : "right"} />
        </button>
        <Hue
          hue={h}
          onChange={(next) => {
            // Collapsed, a hue picked from white or gray comes vivid.
            const vivid = !expanded && s < 1;
            pick({ h: next.h, s: vivid ? 100 : s, v: vivid ? 100 : v, a: 1 });
          }}
        />
        <button
          type="button"
          className={cx(minervaTheme.focusRing, styles.whiteSwatch)}
          aria-pressed={s < 1 && v > 99}
          aria-label="White"
          title="White"
          onClick={() => pick({ h, s: 0, v: 100, a: 1 })}
        />
        <button
          type="button"
          title="Close"
          aria-label="Close color picker"
          className={cx(
            minervaTheme.bare,
            minervaTheme.focusRing,
            styles.iconButton,
          )}
          onClick={props.onClose}
        >
          <CloseIcon aria-hidden className={styles.closeIcon} />
        </button>
      </div>
      {expanded ? <Saturation hsva={hsva} onChange={pick} /> : null}
    </div>
  );
}

/** A ColorPicker under `anchor` (an AnchoredPopover). */
export function ColorPickerPopover(props: {
  anchor: RefObject<HTMLElement | null>;
  /** "start" for a swatch at the start of its row. */
  align?: "start" | "end";
  color: Color;
  onChange: (rgb: Color) => void;
  onClose: () => void;
}) {
  return (
    <AnchoredPopover
      role="dialog"
      aria-label="Color"
      data-minerva-color-picker=""
      anchor={props.anchor}
      align={props.align}
      onClose={props.onClose}
      className={cx(minervaTheme.surface, styles.popover)}
    >
      <ColorPicker
        color={props.color}
        onChange={props.onChange}
        onClose={() => {
          props.onClose();
          props.anchor.current?.focus();
        }}
      />
    </AnchoredPopover>
  );
}
