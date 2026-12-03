import {
  type CSSProperties,
  type ReactNode,
  useId,
  useRef,
  useState,
  type WheelEvent,
} from "react";
import { cx } from "@/components/shared/cx";
import PencilIcon from "@/components/shared/icons/pencil.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import styles from "./TruncatedName.module.css";

/** Scrolls up or down: overflow that scrolls, with more than fits. */
function scrolls(el: HTMLElement) {
  return (
    el.scrollHeight > el.clientHeight &&
    /auto|scroll/.test(getComputedStyle(el).overflowY)
  );
}

/**
 * A rename input in the peek's box, growing with the name. Enter or a click
 * away hands back what's typed, Escape the name unchanged; `byKey` when
 * Enter or Escape closed it (so focus can go back to the name).
 */
function RenameBox(props: {
  name: string;
  style: CSSProperties;
  className?: string;
  onDone: (name: string, byKey: boolean) => void;
}) {
  const byKey = useRef(false);
  return (
    <input
      // biome-ignore lint/a11y/noAutofocus: opened by a pencil, F2 or a new group.
      autoFocus
      className={cx(styles.box, styles.rename, props.className)}
      style={props.style}
      defaultValue={props.name}
      aria-label={`Rename ${props.name}`}
      onFocus={(e) => e.currentTarget.select()}
      onBlur={(e) => props.onDone(e.currentTarget.value, byKey.current)}
      // Ours, not a drag's: a chip being renamed stays put.
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        // Ours, not the tab's (whose Escape would end adding).
        e.stopPropagation();
        if (e.key !== "Enter" && e.key !== "Escape") return;
        e.preventDefault();
        if (e.key === "Escape") e.currentTarget.value = props.name;
        byKey.current = true;
        e.currentTarget.blur();
      }}
    />
  );
}

/**
 * A name cut off with "…". Hover or keyboard focus shows it whole over its
 * line, anchored so no panel edge or scroll clips it (see the CSS); a click
 * there clicks the control `children` puts the name in (given `id`, and
 * `rename` to open its rename box; by default a plain span). With
 * `onRenamed`, a pencil after it, or F2, opens a
 * rename box in its place: Enter or a click away hands `onRenamed` the
 * trimmed name if it changed (empty too), Escape keeps it. `renaming` and
 * `onRenaming` hold that state outside (a new group opens in rename).
 */
export function TruncatedName(props: {
  name: string;
  onRenamed?: (name: string) => void;
  renaming?: boolean;
  onRenaming?: (renaming: boolean) => void;
  className?: string;
  /** On the whole-name and rename boxes. */
  boxClassName?: string;
  children?: (text: ReactNode, id: string, rename: () => void) => ReactNode;
}) {
  const id = useId();
  // Its whole-name and rename boxes are placed on its host (see the CSS).
  const anchorName = `--name-${id.replace(/\W/g, "")}`;
  const boxStyle = { positionAnchor: anchorName } as CSSProperties;
  const { onRenamed } = props;
  const [own, setOwn] = useState(false);
  const renaming = Boolean(onRenamed) && (props.renaming ?? own);
  const setRenaming = (on: boolean) => {
    setOwn(on);
    props.onRenaming?.(on);
  };
  const hostRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  // Before the peek shows: where the name's first letter sits on its line,
  // so the peek draws the whole name from that same spot (centered in a
  // chip, or before the "…") with the pencil after it.
  const placePeek = () => {
    const host = hostRef.current;
    const text = textRef.current;
    if (!host || !text || renaming) return;
    const range = document.createRange();
    range.selectNodeContents(text);
    const glyphs = range.getBoundingClientRect();
    if (glyphs.width === 0) host.style.removeProperty("--peek-x");
    else {
      const x = glyphs.left - host.getBoundingClientRect().left;
      host.style.setProperty("--peek-x", `${x}px`);
    }
  };
  // The peek and rename box are fixed, so their containing block is the
  // sidebar (its transform), not the list they sit in, and the wheel over
  // them would scroll nothing: they hand it to that list.
  const scrollList = (e: WheelEvent<HTMLSpanElement>) => {
    if (!(e.target as Element).closest(`.${styles.box}`)) return;
    let list = hostRef.current?.parentElement;
    while (list && !scrolls(list)) list = list.parentElement;
    list?.scrollBy(0, e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY);
  };
  const text = (
    <span ref={textRef} className={styles.text}>
      {props.name}
    </span>
  );
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: F2 from its control or pencil.
    <span
      ref={hostRef}
      className={cx(styles.host, props.className)}
      style={{ anchorName } as CSSProperties}
      onPointerEnter={placePeek}
      onFocus={placePeek}
      onWheel={scrollList}
      onKeyDown={(e) => {
        if (e.key !== "F2" || !onRenamed || renaming) return;
        e.preventDefault();
        setRenaming(true);
      }}
    >
      {props.children
        ? props.children(text, id, () => setRenaming(true))
        : text}
      {renaming && onRenamed ? (
        <RenameBox
          name={props.name}
          style={boxStyle}
          className={props.boxClassName}
          onDone={(typed, byKey) => {
            setRenaming(false);
            // Enter or Escape: back to its control (a click away moved on).
            if (byKey) document.getElementById(id)?.focus();
            const name = typed.trim();
            if (name !== props.name) onRenamed(name);
          }}
        />
      ) : (
        <span
          className={cx(styles.box, styles.peek, props.boxClassName)}
          style={boxStyle}
        >
          <label htmlFor={props.children ? id : undefined} aria-hidden>
            <span className={styles.text}>{props.name}</span>
          </label>
          {onRenamed ? (
            <button
              type="button"
              className={cx(minervaTheme.focusRing, styles.pencil)}
              title="Rename (F2)"
              aria-label={`Rename ${props.name}`}
              onClick={() => setRenaming(true)}
            >
              <PencilIcon aria-hidden />
            </button>
          ) : null}
        </span>
      )}
    </span>
  );
}
