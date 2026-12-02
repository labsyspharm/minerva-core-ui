import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";

type PanelButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** On: washed, underlined. */
  active?: boolean;
};

/** A button (not a submit, unless `type` says so). */
function PanelButton({
  active,
  className,
  type = "button",
  ...rest
}: PanelButtonProps) {
  return (
    <button
      type={type}
      className={cx(className, active && minervaTheme.controlActive)}
      {...rest}
    />
  );
}

/** An icon button: `header` (28×28, the default) or `row` (24×24). */
export function PanelIconButton({
  variant = "header",
  className,
  ...rest
}: PanelButtonProps & { variant?: "header" | "row" }) {
  return (
    <PanelButton
      data-icon-button=""
      className={cx(
        variant === "row" ? minervaTheme.controlRow : minervaTheme.control,
        className,
      )}
      {...rest}
    />
  );
}

/** A text button, e.g. in a panel's header. */
export function PanelActionButton({ className, ...rest }: PanelButtonProps) {
  return (
    <PanelButton
      className={cx(minervaTheme.control, minervaTheme.controlText, className)}
      {...rest}
    />
  );
}
