import {
  type HTMLAttributes,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useClickOutside } from "@/components/shared/useClickOutside";
import { anchoredMenuPosition } from "@/lib/viewer/anchoredMenuPosition";

/**
 * A fixed popover under `anchor`, right edges lined up, or above it near the
 * window's bottom; rendered only while open. Placed before paint (hidden
 * until then), it then focuses its first control. Escape closes it and
 * refocuses the anchor's button; a click elsewhere, a scroll outside it or a
 * resize closes it too. New content (a menu becoming a panel) wants a new
 * `key`, to be placed and focused again.
 */
export function AnchoredPopover({
  anchor,
  onClose,
  role,
  style,
  onKeyDown,
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  anchor: RefObject<HTMLElement | null>;
  onClose: () => void;
  role: "menu" | "dialog";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ top: number; left: number } | null>(null);
  const placed = at !== null;

  useLayoutEffect(() => {
    const a = anchor.current;
    const pop = ref.current;
    if (!a || !pop) return;
    setAt(
      anchoredMenuPosition(
        a.getBoundingClientRect(),
        pop.getBoundingClientRect(),
        { align: "end" },
      ),
    );
  }, [anchor]);

  // Hidden, it can't take focus.
  useEffect(() => {
    if (!placed) return;
    ref.current
      ?.querySelector<HTMLElement>(
        "button:not(:disabled), input:not(:disabled)",
      )
      ?.focus();
  }, [placed]);

  useClickOutside(true, onClose, [anchor, ref]);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const onScroll = (e: Event) => {
      if (e.target instanceof Node && ref.current?.contains(e.target)) return;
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
    // biome-ignore lint/a11y/noStaticElementInteractions: role is "menu" or "dialog", from the caller.
    <div
      ref={ref}
      role={role}
      {...rest}
      style={{ ...style, ...(at ?? { top: 0, left: 0, visibility: "hidden" }) }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.key !== "Escape" || e.defaultPrevented) return;
        // Ours, not the tab's (which would end adding).
        e.preventDefault();
        e.stopPropagation();
        onClose();
        anchor.current?.querySelector("button")?.focus();
      }}
    />,
    document.body,
  );
}
