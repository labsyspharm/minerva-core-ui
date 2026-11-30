import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import MoreIcon from "@/components/shared/icons/more.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import { AnchoredPopover } from "./AnchoredPopover";
import { cx } from "./cx";
import styles from "./Split.module.css";

type MoreMenuItem = {
  label: string;
  title?: string;
  disabled?: boolean;
  /** Runs on a pick, which closes the menu. */
  onSelect?: () => void;
  /** Opened in the menu's place on a pick (a dialog), e.g. Optimize colors. */
  panel?: { label: string; render: (done: () => void) => ReactNode };
};

/**
 * A "⋯" button and its menu. The menu (or the panel an item opens in its
 * place) sits under the button, or above it when the window has no room
 * below, and closes on Escape, a click elsewhere or a scroll; the menu also
 * on a pick. The button stays shown while open (`aria-expanded`).
 */
export function MoreMenu(props: {
  /** What it's for, e.g. a group's name: "More for {name}", "{name} actions". */
  name: string;
  items: MoreMenuItem[];
  /** On the button, e.g. to hide it until its row is hovered. */
  className?: string;
}) {
  const [view, setView] = useState<"menu" | { panelOf: string } | null>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const panel =
    view && view !== "menu"
      ? props.items.find((item) => item.label === view.panelOf)?.panel
      : undefined;
  const open = view === "menu" || panel !== undefined;
  const close = (refocus = false) => {
    setView(null);
    if (refocus) anchor.current?.querySelector("button")?.focus();
  };
  const surface = {
    anchor,
    onClose: () => close(),
    className: minervaTheme.menuFixed,
  };
  // Up and down step through the menu's items.
  const onArrow = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [
      ...e.currentTarget.querySelectorAll<HTMLButtonElement>(
        "button:not(:disabled)",
      ),
    ];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const step = e.key === "ArrowDown" ? 1 : -1;
    items[(i + step + items.length) % items.length]?.focus();
  };
  return (
    <>
      <span ref={anchor} className={styles.moreWrap}>
        <PanelIconButton
          variant="row"
          className={props.className}
          title="More"
          aria-label={`More for ${props.name}`}
          aria-haspopup={panel ? "dialog" : "menu"}
          aria-expanded={open}
          onClick={() => (open ? close() : setView("menu"))}
        >
          <MoreIcon aria-hidden />
        </PanelIconButton>
      </span>
      {panel ? (
        <AnchoredPopover
          key={panel.label}
          role="dialog"
          aria-label={panel.label}
          {...surface}
        >
          {panel.render(() => close(true))}
        </AnchoredPopover>
      ) : view === "menu" ? (
        <AnchoredPopover
          key="menu"
          role="menu"
          aria-label={`${props.name} actions`}
          {...surface}
          className={cx(surface.className, styles.moreMenu)}
          onKeyDown={onArrow}
        >
          {props.items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              className={minervaTheme.menuItem}
              disabled={item.disabled}
              title={item.title}
              onClick={() => {
                if (item.panel) {
                  setView({ panelOf: item.label });
                  return;
                }
                close();
                item.onSelect?.();
              }}
            >
              {item.label}
            </button>
          ))}
        </AnchoredPopover>
      ) : null}
    </>
  );
}
