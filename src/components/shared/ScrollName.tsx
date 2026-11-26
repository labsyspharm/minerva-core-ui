import { type ReactNode, useRef } from "react";
import PencilIcon from "@/components/shared/icons/pencil.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import styles from "./ScrollName.module.css";

export const scrollNameStyles = styles;

/**
 * Once `host` is hovered or focused (its pencil showing), how far `text`
 * slides to show its end within its parent's content box: --shift and its
 * duration --slide, set on `host` for the CSS.
 */
export function revealName(host: HTMLElement, text: HTMLElement | null) {
  requestAnimationFrame(() => {
    const box = text?.parentElement;
    if (!text || !box) return;
    const cs = getComputedStyle(box);
    const room =
      box.clientWidth -
      Number.parseFloat(cs.paddingLeft) -
      Number.parseFloat(cs.paddingRight);
    const shift = Math.max(0, Math.ceil(text.scrollWidth - room));
    host.style.setProperty("--shift", `${shift}px`);
    host.style.setProperty("--slide", `${Math.max(300, shift * 30)}ms`);
  });
}

/** The rename pencil a scrolling name shows at its right edge. */
export function RenamePencil(props: {
  name: string;
  /** e.g. "Rename (F2)" where F2 works. */
  title?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`${minervaTheme.focusRing} ${styles.pencil}`}
      title={props.title ?? "Rename"}
      aria-label={`Rename ${props.name}`}
      onClick={props.onClick}
    >
      <PencilIcon aria-hidden />
    </button>
  );
}

/**
 * A name cut off with "…" at rest; on hover or focus a rename pencil takes
 * its right edge and the name slides to show its end. `children` wraps the
 * name's text (e.g. in the button that selects it); by default a plain span.
 */
export function ScrollName(props: {
  name: string;
  /** Without it, no pencil. */
  onRename?: () => void;
  renameTitle?: string;
  className?: string;
  children?: (text: ReactNode) => ReactNode;
}) {
  const textRef = useRef<HTMLSpanElement>(null);
  const text = (
    <span ref={textRef} className={styles.text}>
      {props.name}
    </span>
  );
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover only measures the name for scrolling; its children are the controls.
    <span
      className={`${styles.host} ${styles.box} ${props.className ?? ""}`}
      onPointerEnter={(e) => revealName(e.currentTarget, textRef.current)}
      onFocus={(e) => revealName(e.currentTarget, textRef.current)}
    >
      {props.children ? (
        props.children(text)
      ) : (
        <span className={styles.clip}>{text}</span>
      )}
      {props.onRename ? (
        <span className={styles.trailing}>
          <RenamePencil
            name={props.name}
            title={props.renameTitle}
            onClick={props.onRename}
          />
        </span>
      ) : null}
    </span>
  );
}
