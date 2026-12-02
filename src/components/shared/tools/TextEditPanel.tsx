import { type KeyboardEvent, useId, useState } from "react";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelActionButton } from "@/components/shared/panel/PanelButtons";
import styles from "./TextEditPanel.module.css";

/**
 * A centered box to type an annotation's text in (with a font size field
 * when given `fontSize`), or its name (`singleLine`). It keeps its own
 * draft: the submit button, Ctrl+Enter (Enter on one line) hands it to
 * `onSubmit`; Escape cancels.
 */
export function TextEditPanel(props: {
  title: string;
  text: string;
  fontSize?: number;
  singleLine?: boolean;
  placeholder?: string;
  submitButtonText: string;
  /** Empty text can be submitted (removes a shape's text). */
  allowEmpty?: boolean;
  onSubmit: (text: string, fontSize?: number) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState(props.text);
  const [fontSize, setFontSize] = useState(props.fontSize);
  const fontSizeId = useId();
  const canSubmit = props.allowEmpty || Boolean(text.trim());
  const submit = () => {
    if (canSubmit) props.onSubmit(text, fontSize);
  };
  const field = {
    value: text,
    placeholder: props.placeholder ?? "Enter text",
    onChange: (e: { target: { value: string } }) => setText(e.target.value),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Escape") props.onCancel();
      else if (e.key === "Enter" && (props.singleLine || e.ctrlKey)) submit();
    },
  };
  return (
    <div className={cx(minervaTheme.surface, styles.panel)}>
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

      {props.singleLine ? (
        <input
          // biome-ignore lint/a11y/noAutofocus: the box opens to type in.
          autoFocus
          type="text"
          className={cx(minervaTheme.input, styles.textInput)}
          {...field}
        />
      ) : (
        <textarea
          // biome-ignore lint/a11y/noAutofocus: the box opens to type in.
          autoFocus
          className={cx(minervaTheme.input, styles.textarea)}
          {...field}
        />
      )}

      <div className={styles.actions}>
        <PanelActionButton onClick={props.onCancel}>Cancel</PanelActionButton>
        <PanelActionButton
          onClick={submit}
          disabled={!canSubmit}
          active={canSubmit}
          title={
            props.singleLine
              ? undefined
              : `${props.submitButtonText} (Ctrl+Enter)`
          }
        >
          {props.submitButtonText}
        </PanelActionButton>
      </div>
    </div>
  );
}
