import {
  type CSSProperties,
  type HTMLAttributes,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { isInColorPicker } from "@/components/shared/ColorPickerPopover";
import { useClickOutside } from "@/components/shared/useClickOutside";
import { anchoredMenuPosition } from "@/lib/viewer/anchoredMenuPosition";

/**
 * A fixed popover under `anchor`, right edges lined up (`align` "end", the
 * default) or left ("start"), or above it near the window's bottom; rendered
 * only while open. Placed before paint (hidden until then), it then focuses
 * its first control. A listbox instead takes its combobox's width, and
 * leaves it focus. Escape closes it and refocuses the anchor (or the button
 * in it); a click elsewhere, a scroll outside it or a resize closes it too. New
 * content (a menu becoming a panel) wants a new `key`, to be focused again.
 */
export function AnchoredPopover({
  anchor,
  align = "end",
  onClose,
  role,
  style,
  onKeyDown,
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  anchor: RefObject<HTMLElement | null>;
  align?: "start" | "end";
  onClose: () => void;
  role: "menu" | "dialog" | "listbox";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<CSSProperties | null>(null);
  const placed = at !== null;

  useLayoutEffect(() => {
    const a = anchor.current;
    const pop = ref.current;
    if (!a || !pop) return;
    const place = () => {
      const box = a.getBoundingClientRect();
      setAt({
        ...anchoredMenuPosition(box, pop.getBoundingClientRect(), { align }),
        ...(role === "listbox" && {
          width: box.width,
          minWidth: 0,
          boxSizing: "border-box",
        }),
      });
    };
    place();
    // Again whenever its content resizes it.
    const resize = new ResizeObserver(place);
    resize.observe(pop);
    return () => resize.disconnect();
  }, [anchor, align, role]);

  // Hidden, it can't take focus. With nothing to focus (a menu of disabled
  // items) it takes focus itself, so Escape still reaches it.
  useEffect(() => {
    if (!placed || role === "listbox") return;
    const pop = ref.current;
    (
      pop?.querySelector<HTMLElement>(
        "button:not(:disabled), input:not(:disabled)",
      ) ?? pop
    )?.focus();
  }, [placed, role]);

  useClickOutside(true, onClose, [anchor, ref]);
  // The latest onClose, for the listeners below (set after render, not in it).
  const closeRef = useRef(onClose);
  useLayoutEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    const onScroll = (e: Event) => {
      if (e.target instanceof Node && ref.current?.contains(e.target)) return;
      if (isInColorPicker(e.target)) return;
      closeRef.current();
    };
    const onResize = () => closeRef.current();
    addEventListener("scroll", onScroll, true);
    addEventListener("resize", onResize);
    return () => {
      removeEventListener("scroll", onScroll, true);
      removeEventListener("resize", onResize);
    };
  }, []);

  return createPortal(
    // biome-ignore lint/a11y/noStaticElementInteractions: role is the caller's (menu, dialog or listbox).
    <div
      ref={ref}
      role={role}
      tabIndex={-1}
      {...rest}
      style={{ ...style, ...(at ?? { top: 0, left: 0, visibility: "hidden" }) }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (e.key !== "Escape") return;
        // Ours alone: nothing under the popover (a tab's mode, a dialog) also
        // takes it.
        e.preventDefault();
        e.stopPropagation();
        onClose();
        const a = anchor.current;
        (a?.matches("button") ? a : a?.querySelector("button"))?.focus();
      }}
    />,
    document.body,
  );
}
