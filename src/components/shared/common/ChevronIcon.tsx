import { cx } from "@/components/shared/cx";
import ChevronDownIcon from "@/components/shared/icons/chevron-down.svg?react";
import styles from "./ChevronIcon.module.css";

/** Its turn from the SVG's down (`rotate`, so a caller's transform adds to it). */
const TURN = { down: 0, left: 90, up: 180, right: -90 };

/** The chevron, pointing `direction` (down by default). */
export function ChevronIcon(props: {
  direction?: keyof typeof TURN;
  className?: string;
}) {
  return (
    <ChevronDownIcon
      aria-hidden
      className={cx(styles.chevron, props.className)}
      style={{ rotate: `${TURN[props.direction ?? "down"]}deg` }}
    />
  );
}
