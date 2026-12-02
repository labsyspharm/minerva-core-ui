import { type ReactNode, useRef, useState } from "react";
import { AnchoredPopover } from "@/components/shared/AnchoredPopover";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import styles from "./ToolSubmenu.module.css";

/**
 * A toolbar button for a family of tools (e.g. Shapes), showing the one in
 * use (else `parentIcon`), and its menu of them under it.
 */
export function ToolSubmenu(props: {
  items: { id: string; icon: ReactNode; title: string }[];
  activeTool: string;
  onToolChange: (toolId: string) => void;
  parentIcon: ReactNode;
  parentTitle: string;
}) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);
  const activeItem = props.items.find((item) => item.id === props.activeTool);
  return (
    <div ref={anchor}>
      <PanelIconButton
        className={styles.toggle}
        active={Boolean(activeItem)}
        title={props.parentTitle}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {activeItem ? activeItem.icon : props.parentIcon}
        <ChevronIcon className={styles.chevron} />
      </PanelIconButton>
      {open ? (
        <AnchoredPopover
          anchor={anchor}
          align="start"
          role="menu"
          aria-label={props.parentTitle}
          className={cx(minervaTheme.menuFixed, styles.menu)}
          onClose={() => setOpen(false)}
        >
          {props.items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitemradio"
              aria-checked={item === activeItem}
              className={cx(
                minervaTheme.menuItem,
                item === activeItem && minervaTheme.selectLeft,
              )}
              onClick={() => {
                setOpen(false);
                props.onToolChange(item.id);
              }}
            >
              {item.icon}
              {item.title}
            </button>
          ))}
        </AnchoredPopover>
      ) : null}
    </div>
  );
}
