import { Fragment, type ReactNode, useRef, useState } from "react";
import { AnchoredPopover } from "@/components/shared/AnchoredPopover";
import { cx } from "@/components/shared/cx";
import MoreIcon from "@/components/shared/icons/more.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";

type MoreMenuItem = {
  label: string;
  title?: string;
  disabled?: boolean;
  /** Runs on a pick, which closes the menu. */
  onSelect?: () => void;
  /** Shown under it, indented, on a pick (which then keeps the menu open). */
  submenu?: MoreMenuItem[];
  /** Opened in the menu's place on a pick (a dialog), e.g. Optimize colors. */
  panel?: {
    label: string;
    render: (done: () => void) => ReactNode;
    /** On the panel's box, with the menu's own. */
    className?: string;
  };
};

/**
 * A "⋯" button (or `icon`) and its menu. The menu (or the panel an item
 * opens in its place) sits under the button, or above it when the window has
 * no room below, and closes on Escape, a click elsewhere or a scroll; the
 * menu also on a pick. The button stays shown while open (`aria-expanded`).
 */
export function MoreMenu(props: {
  /** What it's for, e.g. a group's name: "More for {name}", "{name} actions". */
  name: string;
  items: MoreMenuItem[];
  /** The button's icon and name, when not "⋯" and "More" (e.g. "+"). */
  icon?: ReactNode;
  title?: string;
  /** The button's size: a row's (the default) or a bar's ("header"). */
  variant?: "header" | "row";
  /** Right edges lined up (the default), or left ("start") at a left edge. */
  align?: "start" | "end";
  disabled?: boolean;
  /** The button's class. */
  triggerClassName?: string;
}) {
  const [view, setView] = useState<"menu" | { panelOf: string } | null>(null);
  // The item whose submenu shows.
  const [expanded, setExpanded] = useState<string | null>(null);
  // The button; set as it opens the menu.
  const anchor = useRef<HTMLButtonElement | null>(null);
  const panel =
    view && view !== "menu"
      ? props.items.find((item) => item.label === view.panelOf)?.panel
      : undefined;
  const open = view === "menu" || panel !== undefined;
  const close = (refocus = false) => {
    setView(null);
    setExpanded(null);
    if (refocus) anchor.current?.focus();
  };
  const surface = {
    anchor,
    align: props.align,
    onClose: () => close(),
    className: minervaTheme.menuFixed,
  };
  return (
    <>
      <PanelIconButton
        variant={props.variant ?? "row"}
        className={props.triggerClassName}
        disabled={props.disabled}
        title={props.title ?? "More"}
        aria-label={props.title ?? `More for ${props.name}`}
        aria-haspopup={panel ? "dialog" : "menu"}
        aria-expanded={open}
        onClick={(e) => {
          anchor.current = e.currentTarget;
          if (open) close();
          else setView("menu");
        }}
      >
        {props.icon ?? <MoreIcon aria-hidden />}
      </PanelIconButton>
      {panel ? (
        <AnchoredPopover
          key={panel.label}
          role="dialog"
          aria-label={panel.label}
          {...surface}
          className={cx(surface.className, panel.className)}
        >
          {panel.render(() => close(true))}
        </AnchoredPopover>
      ) : view === "menu" ? (
        <AnchoredPopover
          key="menu"
          role="menu"
          aria-label={`${props.name} actions`}
          {...surface}
        >
          {props.items.map((item) => (
            <Fragment key={item.label}>
              <button
                type="button"
                role="menuitem"
                className={minervaTheme.menuItem}
                disabled={item.disabled}
                title={item.title}
                aria-expanded={
                  item.submenu ? expanded === item.label : undefined
                }
                onClick={() => {
                  if (item.submenu) {
                    setExpanded((v) => (v === item.label ? null : item.label));
                    return;
                  }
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
              {item.submenu && expanded === item.label
                ? item.submenu.map((sub) => (
                    <button
                      key={sub.label}
                      type="button"
                      role="menuitem"
                      className={cx(
                        minervaTheme.menuItem,
                        minervaTheme.menuSubItem,
                      )}
                      disabled={sub.disabled}
                      title={sub.title}
                      onClick={() => {
                        close();
                        sub.onSelect?.();
                      }}
                    >
                      {sub.label}
                    </button>
                  ))
                : null}
            </Fragment>
          ))}
        </AnchoredPopover>
      ) : null}
    </>
  );
}
