import { useId, useState } from "react";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelActionButton } from "@/components/shared/panel/PanelButtons";
import styles from "./TextEditPanel.module.css";

/**
 * A box to type an annotation's text in (with a font size field when given
 * `fontSize`), centered on the screen. It keeps its own draft: the submit
 * button or Ctrl+Enter hands it to `onSubmit`; Escape cancels.
 */
export function TextEditPanel(props: {
  title: string;
  text: string;
  fontSize?: number;
  submitButtonText: string;
  /** Empty text can be submitted (removes a shape's text). */
  allowEmpty?: boolean;
  /** In a popover's panel (a row's "⋯"), not centered on the screen. */
  inline?: boolean;
  onSubmit: (text: string, fontSize?: number) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState(props.text);
  const [fontSize, setFontSize] = useState(props.fontSize);
  const fontSizeId = useId();
  const canSubmit = props.allowEmpty || Boolean(text.trim());
  const submit = () => {
    if (canSubmit) props.onSubmit(text.trim(), fontSize);
  };
  return (
    <div
      className={
        props.inline ? styles.inline : cx(minervaTheme.surface, styles.panel)
      }
    >
      <div className={styles.title}>{props.title}</div>

      {fontSize === undefined ? null : (
        <div className={styles.field}>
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
        // biome-ignore lint/a11y/noAutofocus: the box opens to type in.
        autoFocus
        className={cx(minervaTheme.input, styles.textarea)}
        value={text}
        placeholder="Enter text"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") props.onCancel();
          else if (e.key === "Enter" && e.ctrlKey) submit();
        }}
      />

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
