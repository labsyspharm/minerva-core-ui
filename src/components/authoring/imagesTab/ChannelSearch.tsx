import type { RefObject } from "react";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import styles from "./ChannelSearch.module.css";

/**
 * The channel search box beside each image's name, filtering its tiles.
 * Escape clears it; with it already empty, Escape calls `onEscapeEmpty`.
 */
export function ChannelSearch(props: {
  value: string;
  onChange: (value: string) => void;
  /** Accessible name, e.g. "Search SARDANA channels". */
  label: string;
  onEscapeEmpty?: () => void;
  inputRef?: RefObject<HTMLInputElement | null>;
}) {
  return (
    <input
      ref={props.inputRef}
      type="search"
      className={cx(minervaTheme.input, styles.search)}
      placeholder="Search channels"
      aria-label={props.label}
      value={props.value}
      onChange={(e) => props.onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          if (props.value) props.onChange("");
          else props.onEscapeEmpty?.();
        }
      }}
    />
  );
}
