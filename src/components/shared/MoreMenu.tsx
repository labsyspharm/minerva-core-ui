import {
  Fragment,
  type ReactNode,
  type RefObject,
  useRef,
  useState,
} from "react";
import { AnchoredPopover } from "@/components/shared/AnchoredPopover";
import { cx } from "@/components/shared/cx";
import MoreIcon from "@/components/shared/icons/more.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";

type MenuPick = {
  label: string;
  title?: string;
  disabled?: boolean;
  /**
   * Runs on a pick, which closes the menu; `anchor` (its button) can anchor
   * a fly-out, e.g. Replace image.
   */
  onSelect?: (anchor: RefObject<HTMLButtonElement | null>) => void;
};

type MoreMenuItem = MenuPick & {
  /** Shown under it, indented, on a pick (which keeps the menu open). */
  submenu?: MenuPick[];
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
  /** Right edges lined up (the default), or left ("start") at a left edge. */
  align?: "start" | "end";
  /** The button's class. */
  triggerClassName?: string;
}) {
  // Shut, the menu (with the item whose submenu shows), or an item's panel.
  const [view, setView] = useState<
    null | { expanded: string | null } | { panelOf: string }
  >(null);
  // The button; set as it opens the menu.
  const anchor = useRef<HTMLButtonElement | null>(null);
  const panel =
    view && "panelOf" in view
      ? props.items.find((item) => item.label === view.panelOf)?.panel
      : undefined;
  const menu = view && "expanded" in view ? view : null;
  const open = menu !== null || panel !== undefined;
  const close = (refocus = false) => {
    setView(null);
    if (refocus) anchor.current?.focus();
  };
  const surface = {
    anchor,
    align: props.align,
    onClose: () => close(),
    className: minervaTheme.menuFixed,
  };
  const pickButton = (
    item: MenuPick,
    onClick: () => void,
    extra?: { className?: string; expanded?: boolean },
  ) => (
    <button
      key={item.label}
      type="button"
      role="menuitem"
      className={cx(minervaTheme.menuItem, extra?.className)}
      disabled={item.disabled}
      title={item.title}
      aria-expanded={extra?.expanded}
      onClick={onClick}
    >
      {item.label}
    </button>
  );
  const pick = (item: MenuPick) => () => {
    close();
    item.onSelect?.(anchor);
  };
  return (
    <>
      <PanelIconButton
        variant="row"
        className={props.triggerClassName}
        title={props.title ?? "More"}
        aria-label={props.title ?? `More for ${props.name}`}
        aria-haspopup={panel ? "dialog" : "menu"}
        aria-expanded={open}
        onClick={(e) => {
          anchor.current = e.currentTarget;
          if (open) close();
          else setView({ expanded: null });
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
      ) : menu ? (
        <AnchoredPopover
          key="menu"
          role="menu"
          aria-label={`${props.name} actions`}
          {...surface}
        >
          {props.items.map((item) => (
            <Fragment key={item.label}>
              {pickButton(
                item,
                item.submenu
                  ? () =>
                      setView({
                        expanded:
                          menu.expanded === item.label ? null : item.label,
                      })
                  : item.panel
                    ? () => setView({ panelOf: item.label })
                    : pick(item),
                item.submenu
                  ? { expanded: menu.expanded === item.label }
                  : undefined,
              )}
              {item.submenu && menu.expanded === item.label
                ? item.submenu.map((sub) =>
                    pickButton(sub, pick(sub), {
                      className: minervaTheme.menuSubItem,
                    }),
                  )
                : null}
            </Fragment>
          ))}
        </AnchoredPopover>
      ) : null}
    </>
  );
}
