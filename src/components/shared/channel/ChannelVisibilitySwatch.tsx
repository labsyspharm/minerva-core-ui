import type {
  CSSProperties,
  MouseEventHandler,
  PointerEvent,
  ReactNode,
} from "react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { cx } from "@/components/shared/cx";
import EyeIcon from "@/components/shared/icons/eye.svg?react";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import { VIEWER_INTENSITY_LIMIT_HINT } from "@/lib/imaging/channelKind";
import styles from "./ChannelVisibilitySwatch.module.css";

/** A label that follows the pointer over `children` while `enabled`. */
export function CursorHint(props: {
  enabled: boolean;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  // Only a hint that shows needs the pointer (every channel chip has one).
  const track = (e: PointerEvent<HTMLElement>) => {
    if (props.enabled) setPos({ x: e.clientX, y: e.clientY });
  };
  return (
    <span
      className={cx(styles.cursorHintHost, props.className)}
      onPointerEnter={track}
      onPointerMove={track}
      onPointerLeave={() => setPos(null)}
    >
      {props.children}
      {props.enabled && pos
        ? createPortal(
            <output
              className={styles.cursorHint}
              style={
                {
                  "--hint-x": `${pos.x}px`,
                  "--hint-y": `${pos.y}px`,
                } as CSSProperties
              }
            >
              {props.label}
            </output>,
            document.body,
          )
        : null}
    </span>
  );
}

/**
 * The eye: shows or hides a channel, group, class or image. Eye or nothing,
 * as in Illustrator's layers: hidden, its slot is empty (a faint eye under
 * the pointer or keyboard). `dim` quiets a shown one (an image none of whose
 * channels are drawn).
 */
export function ChannelVisibilitySwatch(props: {
  visible: boolean;
  title: string;
  ariaLabel: string;
  blocked?: boolean;
  /** Read-only: shows the state without toggling it. */
  disabled?: boolean;
  /** Quiet though shown (an image none of whose channels are drawn). */
  dim?: boolean;
  onClick: MouseEventHandler<HTMLButtonElement>;
}) {
  const { visible, blocked } = props;
  return (
    <CursorHint enabled={Boolean(blocked)} label={VIEWER_INTENSITY_LIMIT_HINT}>
      <PanelIconButton
        variant="row"
        className={cx(styles.eye, (!visible || props.dim) && styles.quiet)}
        title={blocked ? undefined : props.title}
        aria-label={blocked ? VIEWER_INTENSITY_LIMIT_HINT : props.ariaLabel}
        aria-pressed={visible}
        aria-disabled={blocked || undefined}
        disabled={props.disabled}
        onClick={(e) => {
          if (!blocked) props.onClick(e);
        }}
      >
        <EyeIcon aria-hidden className={cx(!visible && styles.ghost)} />
      </PanelIconButton>
    </CursorHint>
  );
}
