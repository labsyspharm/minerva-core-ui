import { type ComponentProps, useRef, useState } from "react";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";

/**
 * A number in a text field (RenameBox's numeric twin). `value` shows while
 * it isn't being edited; Enter or blur hands `onCommit` a changed number,
 * Escape restores `value`.
 */
export function NumberField(
  props: Omit<ComponentProps<"input">, "value" | "onChange"> & {
    value: string;
    onCommit: (n: number) => void;
  },
) {
  const { value, onCommit, className, ...input } = props;
  // Text while editing; otherwise the field follows `value`, live.
  const [draft, setDraft] = useState<string | null>(null);
  const cancel = useRef(false);
  // Its text on focus: unedited, it never commits, even if `value` moved since.
  const start = useRef("");

  const finish = (raw: string) => {
    setDraft(null);
    const skip = cancel.current || raw === start.current;
    cancel.current = false;
    const n = Number.parseFloat(raw);
    if (!skip && Number.isFinite(n)) onCommit(n);
  };

  return (
    <input
      {...input}
      className={cx(minervaTheme.input, className)}
      type="text"
      inputMode="decimal"
      value={draft ?? value}
      onFocus={(e) => {
        start.current = e.currentTarget.value;
        setDraft(start.current);
        e.currentTarget.select();
      }}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={(e) => finish(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== "Escape") return;
        // Ours, not the tab's (whose Escape would end adding).
        e.preventDefault();
        cancel.current = e.key === "Escape";
        e.currentTarget.blur();
      }}
    />
  );
}
