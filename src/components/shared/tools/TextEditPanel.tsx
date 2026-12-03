import { useEffect, useId, useRef, useState } from "react";
import { cx } from "@/components/shared/cx";
import { Dialog } from "@/components/shared/Dialog";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelActionButton } from "@/components/shared/panel/PanelButtons";
import styles from "./TextEditPanel.module.css";

/**
 * A box to type an annotation's text in (with a font size field when given
 * `fontSize`): the shared dialog (Add text), or `inline` in a popover's panel
 * (Edit text, under a row's "⋯"). It keeps its own draft: the submit button
 * or Ctrl+Enter hands it to `onSubmit`; Escape cancels.
 */
export function TextEditPanel(props: {
  title: string;
  text: string;
  fontSize?: number;
  submitButtonText: string;
  /** Empty text can be submitted (removes a shape's text). */
  allowEmpty?: boolean;
  /** In a popover's panel (a row's "⋯"), not the dialog. */
  inline?: boolean;
  onSubmit: (text: string, fontSize?: number) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState(props.text);
  const [fontSize, setFontSize] = useState(props.fontSize);
  const fontSizeId = useId();
  // The dialog opens on its first field (font size); start in the text.
  const textRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => textRef.current?.focus(), []);
  const canSubmit = props.allowEmpty || Boolean(text.trim());
  const submit = () => {
    if (canSubmit) props.onSubmit(text.trim(), fontSize);
  };
  const fields = (
    <>
      {fontSize === undefined ? null : (
        <div className={props.inline ? styles.field : undefined}>
          <label htmlFor={fontSizeId} className={styles.label}>
            Font size
          </label>
          <input
            id={fontSizeId}
            type="number"
            value={fontSize}
            onChange={(e) => setFontSize(parseInt(e.target.value, 10) || 14)}
            min="8"
            max="72"
            className={cx(minervaTheme.input, styles.numberInput)}
          />
        </div>
      )}
      <textarea
        ref={textRef}
        className={cx(minervaTheme.input, styles.textarea)}
        value={text}
        placeholder="Enter text"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (props.inline && e.key === "Escape") props.onCancel();
          else if (e.key === "Enter" && e.ctrlKey) submit();
        }}
      />
    </>
  );
  if (!props.inline) {
    return (
      <Dialog
        title={props.title}
        onCancel={props.onCancel}
        actions={[
          {
            label: props.submitButtonText,
            primary: true,
            disabled: !canSubmit,
            title: `${props.submitButtonText} (Ctrl+Enter)`,
            onClick: submit,
          },
        ]}
      >
        {fields}
      </Dialog>
    );
  }
  return (
    <div className={styles.inline}>
      <div className={styles.title}>{props.title}</div>
      {fields}
      <div className={styles.actions}>
        <PanelActionButton onClick={props.onCancel}>Cancel</PanelActionButton>
        <PanelActionButton
          onClick={submit}
          disabled={!canSubmit}
          active={canSubmit}
          title={`${props.submitButtonText} (Ctrl+Enter)`}
        >
          {props.submitButtonText}
        </PanelActionButton>
      </div>
    </div>
  );
}
