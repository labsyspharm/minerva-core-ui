import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import MoreIcon from "@/components/shared/icons/more.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import { useClickOutside } from "@/components/shared/useClickOutside";
import { anchoredMenuPosition } from "@/lib/viewer/anchoredMenuPosition";
import styles from "./Split.module.css";
import { cx } from "./units";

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
  // The menu, the panel of the item with this label (read from the current
  // items, so it re-renders with them; gone with its item), or closed.
  const [view, setView] = useState<"menu" | { panelOf: string } | null>(null);
  const panel =
    view && view !== "menu"
      ? props.items.find((item) => item.label === view.panelOf)?.panel
      : undefined;
  const open = view === "menu" || panel !== undefined;
  const [at, setAt] = useState<{ top: number; left: number } | null>(null);
  const buttonRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const close = (refocus = false) => {
    setView(null);
    setAt(null);
    if (refocus) buttonRef.current?.querySelector("button")?.focus();
  };
  useClickOutside(open, () => close(), [buttonRef, menuRef]);
  // Measured before paint: under the button, right edges lined up, or above
  // it near the window's bottom.
  useLayoutEffect(() => {
    if (!view || !buttonRef.current || !menuRef.current) return;
    setAt(
      anchoredMenuPosition(
        buttonRef.current.getBoundingClientRect(),
        menuRef.current.getBoundingClientRect(),
        { align: "end" },
      ),
    );
  }, [view]);
  // Focus its first control once placed (it is hidden until then; opening
  // a panel unplaces it, so this runs again).
  const placed = at !== null;
  useEffect(() => {
    if (placed && open) {
      menuRef.current
        ?.querySelector<HTMLButtonElement>("button:not(:disabled)")
        ?.focus();
    }
  }, [placed, open]);
  useEffect(() => {
    if (!open) return;
    // Read when it fires: the menu and a panel are different nodes.
    const onScroll = (e: Event) => {
      if (e.target instanceof Node && menuRef.current?.contains(e.target)) {
        return;
      }
      setView(null);
      setAt(null);
    };
    addEventListener("scroll", onScroll, true);
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll, true);
      removeEventListener("resize", onScroll);
    };
  }, [open]);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close(true);
    } else if (!panel && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const items = [
        ...(menuRef.current?.querySelectorAll<HTMLButtonElement>(
          "button:not(:disabled)",
        ) ?? []),
      ];
      const i = items.indexOf(document.activeElement as never);
      const step = e.key === "ArrowDown" ? 1 : -1;
      items[(i + step + items.length) % items.length]?.focus();
    }
  };
  // The open menu or panel: placed (hidden until measured), keys handled.
  const surface = {
    ref: menuRef,
    className: minervaTheme.menuFixed,
    style: at
      ? { top: at.top, left: at.left }
      : { top: 0, left: 0, visibility: "hidden" as const },
    onKeyDown,
  };
  return (
    <>
      <span ref={buttonRef} className={styles.moreWrap}>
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
      {open
        ? createPortal(
            panel ? (
              <div role="dialog" aria-label={panel.label} {...surface}>
                {panel.render(() => close(true))}
              </div>
            ) : (
              <div
                role="menu"
                aria-label={`${props.name} actions`}
                {...surface}
                className={cx(surface.className, styles.moreMenu)}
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
                        setAt(null);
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
              </div>
            ),
            document.body,
          )
        : null}
    </>
  );
}
