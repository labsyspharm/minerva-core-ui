import type {
  CSSProperties,
  MouseEventHandler,
  PointerEvent,
  ReactNode,
} from "react";
import { useState } from "react";
import { createPortal } from "react-dom";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { VIEWER_INTENSITY_LIMIT_HINT } from "@/lib/imaging/channelKind";
import styles from "./ChannelRow.module.css";

export const EyeIcon = () => (
  <svg
    aria-hidden="true"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const EyeOffIcon = () => (
  <svg
    aria-hidden="true"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

type VisibilityProps = {
  visible: boolean;
  title: string;
  ariaLabel: string;
  blocked?: boolean;
  /** Read-only: shows the state without toggling it. */
  disabled?: boolean;
  onClick: MouseEventHandler<HTMLButtonElement>;
};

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
      className={[styles.cursorHintHost, props.className]
        .filter(Boolean)
        .join(" ")}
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

/** Eye toggle for channel / group visibility (Photoshop-style). */
export function ChannelVisibilitySwatch(props: VisibilityProps) {
  const { visible, title, ariaLabel, blocked, disabled, onClick } = props;
  return (
    <CursorHint enabled={Boolean(blocked)} label={VIEWER_INTENSITY_LIMIT_HINT}>
      <button
        type="button"
        className={[
          minervaTheme.focusRing,
          styles.channelVisibilityButton,
          visible ? "" : styles.channelVisibilityButtonHidden,
        ]
          .filter(Boolean)
          .join(" ")}
        title={blocked ? undefined : title}
        aria-label={blocked ? VIEWER_INTENSITY_LIMIT_HINT : ariaLabel}
        aria-pressed={visible}
        aria-disabled={blocked || undefined}
        disabled={disabled}
        onClick={(e) => {
          if (blocked) return;
          onClick(e);
        }}
      >
        {visible ? <EyeIcon /> : <EyeOffIcon />}
      </button>
    </CursorHint>
  );
}
