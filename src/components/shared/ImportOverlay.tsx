import { type ReactNode, useId, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelActionButton } from "@/components/shared/panel/PanelButtons";
import { TruncatedName } from "@/components/shared/TruncatedName";
import styles from "./ImportOverlay.module.css";

/**
 * The import dialog for a file or URL (`title`): a modal <dialog>, so focus
 * stays in it and Escape cancels (unless `cancelDisabled`).
 */
export function ImportOverlay(props: {
  title: string;
  children?: ReactNode;
  error?: string | null;
  busy?: boolean;
  busyLabel?: string;
  cancelDisabled?: boolean;
  importDisabled?: boolean;
  onCancel: () => void;
  onImport: () => void;
}) {
  const busy = props.busy === true;
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  // Before paint, so it never shows in place.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  const cancel = () => {
    if (!props.cancelDisabled) props.onCancel();
  };
  // On body, so it never inherits a collapsed panel's pointer-events: none.
  return createPortal(
    <dialog
      ref={ref}
      className={cx(minervaTheme.surface, styles.dialog)}
      aria-busy={busy}
      aria-labelledby={titleId}
      onKeyDown={(e) => {
        // Escape never reaches the browser, which force-closes on a second one.
        if (e.key !== "Escape" || e.defaultPrevented) return;
        e.preventDefault();
        cancel();
      }}
      onCancel={(e) => {
        // Closed by its caller, not the browser.
        e.preventDefault();
        cancel();
      }}
    >
      <div id={titleId} className={styles.file}>
        <TruncatedName name={props.title} />
      </div>
      {props.children != null ? (
        <fieldset disabled={props.importDisabled} className={styles.fields}>
          {props.children}
        </fieldset>
      ) : null}
      {props.error ? (
        <div className={styles.error} role="alert">
          {props.error}
        </div>
      ) : null}
      <div className={styles.footer}>
        <PanelActionButton
          onClick={props.onCancel}
          disabled={props.cancelDisabled}
        >
          Cancel
        </PanelActionButton>
        <PanelActionButton
          className={styles.import}
          disabled={props.importDisabled}
          onClick={props.onImport}
        >
          {busy ? (
            <>
              <span className={minervaTheme.spinnerSm} aria-hidden="true" />
              {props.busyLabel ?? "Importing…"}
            </>
          ) : (
            "Import"
          )}
        </PanelActionButton>
      </div>
    </dialog>,
    document.body,
  );
}
