import { type ReactNode, useEffect, useRef, useState } from "react";
import { cx } from "@/components/shared/cx";
import { buildStamp } from "@/lib/version/buildStamp";
import styles from "./ViewerInfo.module.css";

const BUILD_STAMP = buildStamp();

export type ViewerInfoLine = { key: string; text: string };

/**
 * The viewer's bottom-right info button (2D and 3D): its panel lists the
 * images and their resolution, the build, and `footer` (the published
 * player's "Edit this story").
 */
export function ViewerInfo(props: {
  lines: readonly ViewerInfoLine[];
  footer?: ReactNode;
  /** Placement over the viewer's own controls (e.g. its stacking). */
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const root = rootRef.current;
      if (!root || root.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div className={cx(styles.viewerInfo, props.className)} ref={rootRef}>
      {open ? (
        <div
          className={styles.viewerInfoPanel}
          role="dialog"
          aria-label="Image list and resolution"
        >
          <div className={styles.viewerInfoPanelHead}>
            <span>Images</span>
            <button
              type="button"
              className={styles.viewerInfoClose}
              aria-label="Close image list"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>
          {props.lines.length > 0 ? (
            <output className={styles.viewerInfoList}>
              {props.lines.map((line) => (
                <div key={line.key} title={line.text}>
                  {line.text}
                </div>
              ))}
            </output>
          ) : null}
          <div
            className={styles.viewerInfoStamp}
            title={[BUILD_STAMP?.title, navigator.userAgent]
              .filter(Boolean)
              .join("\n")}
          >
            {BUILD_STAMP ? <div>{BUILD_STAMP.text}</div> : null}
          </div>
          {props.footer ? (
            <div className={styles.viewerInfoFooter}>{props.footer}</div>
          ) : null}
        </div>
      ) : null}
      <button
        type="button"
        className={styles.viewerInfoButton}
        aria-label="Image list and resolution"
        aria-expanded={open}
        onClick={() => setOpen((was) => !was)}
      >
        {/* A dark disc just past the ring, drawn here so the global button
            radius cannot square it: reads on light and dark images. */}
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="8" fill="#000" fillOpacity="0.55" />
          <g fill="none" stroke="#fff" strokeLinecap="round">
            <circle cx="8" cy="8" r="6.25" strokeWidth="1.25" />
            <path d="M8 7.2v4.2M8 4.6v.6" strokeWidth="1.4" />
          </g>
        </svg>
      </button>
    </div>
  );
}
