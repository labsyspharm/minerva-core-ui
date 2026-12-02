import {
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelActionButton } from "@/components/shared/panel/PanelButtons";
import { TruncatedName } from "@/components/shared/TruncatedName";
import styles from "./Dialog.module.css";

export type DialogAction = {
  label: string;
  onClick: () => void;
  /** The main action, in blue; it shows the spinner while `busy`. */
  primary?: boolean;
  disabled?: boolean;
  title?: string;
};

/**
 * The app's modal: a title (cut to fit, e.g. a file name), fields, an error
 * and a footer of Cancel then `actions`. A modal <dialog> portaled to the
 * body, so it shows with the panel collapsed and keeps focus. Escape cancels
 * unless `cancelDisabled`; leave out `onCancel` while nothing can stop the
 * work, and Escape does nothing.
 */
export function Dialog(props: {
  title: string;
  children?: ReactNode;
  error?: string | null;
  busy?: boolean;
  /** The primary action's label while `busy`. */
  busyLabel?: string;
  /** Disables the fields. */
  disabled?: boolean;
  onCancel?: () => void;
  cancelLabel?: string;
  cancelDisabled?: boolean;
  actions?: DialogAction[];
}) {
  const busy = props.busy === true;
  const actions = props.actions ?? [];
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  const cancel = () => {
    if (!props.cancelDisabled) props.onCancel?.();
  };
  const cancelRef = useRef(cancel);
  cancelRef.current = cancel;
  // Escape cancels and never closes the <dialog> itself (Chrome force-closes
  // on a second Escape). On the document, so it still works once focus falls
  // to the body, e.g. when the focused button goes away.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const inside =
        e.target === document.body ||
        (e.target instanceof Node && ref.current?.contains(e.target));
      if (!inside) return;
      e.preventDefault();
      cancelRef.current();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      // minerva-portal: in the focus ring's scope, though on <body>.
      className={cx("minerva-portal", minervaTheme.surface, styles.dialog)}
      aria-busy={busy}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        cancel();
      }}
    >
      <div id={titleId} className={styles.title}>
        <TruncatedName name={props.title} />
      </div>
      {props.children != null ? (
        <fieldset disabled={props.disabled} className={styles.fields}>
          {props.children}
        </fieldset>
      ) : null}
      {props.error ? (
        <div className={styles.error} role="alert">
          {props.error}
        </div>
      ) : null}
      {props.onCancel || actions.length > 0 ? (
        <div className={styles.footer}>
          {props.onCancel ? (
            <PanelActionButton
              className={styles.cancel}
              onClick={props.onCancel}
              disabled={props.cancelDisabled}
            >
              {props.cancelLabel ?? "Cancel"}
            </PanelActionButton>
          ) : null}
          {actions.map((a) => (
            <PanelActionButton
              key={a.label}
              className={cx(a.primary && styles.primary)}
              disabled={a.disabled}
              title={a.title}
              onClick={a.onClick}
            >
              {busy && a.primary ? (
                <>
                  <span className={minervaTheme.spinnerSm} aria-hidden="true" />
                  {props.busyLabel ?? a.label}
                </>
              ) : (
                a.label
              )}
            </PanelActionButton>
          ))}
        </div>
      ) : null}
    </dialog>,
    document.body,
  );
}
