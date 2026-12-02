import type { ReactNode } from "react";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import panel from "./panelShared.module.css";

/**
 * A panel section's header: its label, then `children` (its actions) at the
 * end. With `fold`, chevron and label fold the section to this one line and
 * the count shows only while folded; without, the count always shows.
 */
export function SectionHead(props: {
  label: string;
  count?: number;
  fold?: { folded: boolean; onToggle: () => void };
  className?: string;
  children?: ReactNode;
}) {
  const { fold } = props;
  const count =
    props.count !== undefined && (!fold || fold.folded) ? (
      <span className={panel.sectionCount}>{props.count}</span>
    ) : null;
  return (
    <div className={cx(panel.sectionHead, props.className)}>
      <h2 className={panel.sectionLabel}>
        {fold ? (
          <button
            type="button"
            className={cx(
              minervaTheme.focusRing,
              minervaTheme.bare,
              panel.sectionFold,
            )}
            aria-expanded={!fold.folded}
            onClick={fold.onToggle}
          >
            <ChevronIcon direction={fold.folded ? "right" : "down"} />
            {props.label}
            {count}
          </button>
        ) : (
          <>
            {props.label} {count}
          </>
        )}
      </h2>
      {props.children}
    </div>
  );
}
