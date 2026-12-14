import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import styles from "./ClampedChips.module.css";

/** Space between the last chip and its "+N". */
const MORE_GAP = 6;
/** A 12px "+" or digit's width, with slack (`.more`). */
const MORE_CH = 7.5;

/** Room kept at the last row's end for "+`hidden`", sized to its digits. */
const reserve = (hidden: number) =>
  MORE_GAP + MORE_CH * (1 + String(hidden).length);

/**
 * Chips (each a `div` child; separators marked `data-sep`, extras such as
 * a "No matches." note `data-aux`) clamped to `rows` rows, the last ending in a
 * "+N" that calls `onOpen`; all of them wrap when `open`, a "show fewer"
 * after the last one. `sig` changes when the set of chips does; a chip
 * that only changes size is re-measured on its own. Focus follows: "+N"
 * moves it to the first chip it revealed, "show fewer" back to the "+N".
 */
export function ClampedChips(props: {
  rows: number;
  open: boolean;
  onOpen: () => void;
  /** When given, an opened line too long to clamp has a "show fewer" chevron calling it. */
  onClose?: () => void;
  sig: string;
  className?: string;
  children: ReactNode;
}) {
  const { rows, open, sig } = props;
  const ref = useRef<HTMLDivElement>(null);
  // The "+N"'s spot and count (open: what clamping would cut off); null
  // when none is.
  const [fit, setFit] = useState<{
    hidden: number;
    left: number;
    top: number;
  } | null>(null);
  // Where focus goes once an open or close has rendered.
  const focusNext = useRef<number | "more" | null>(null);
  const firstHidden = useRef(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `sig` re-measures when chips come or go, open or not.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      // `data-aux` children are never cut off.
      const list = [
        ...el.querySelectorAll<HTMLElement>(":scope > div:not([data-aux])"),
      ];
      const end = (c: HTMLElement) => c.offsetLeft + c.offsetWidth;
      const isSep = (c?: HTMLElement) => c?.dataset.sep !== undefined;
      const cut = (k: number) => list.slice(k).filter((c) => !isSep(c)).length;
      let n = list.length;
      const tops = [...new Set(list.map((c) => c.offsetTop))].sort(
        (a, b) => a - b,
      );
      if (tops.length > rows) {
        const lastTop = tops[rows - 1];
        n = list.findIndex((c) => c.offsetTop > lastTop);
        // Each chip given up grows the count, so its room is re-sized.
        while (
          n > 0 &&
          (isSep(list[n - 1]) ||
            (list[n - 1].offsetTop === lastTop &&
              end(list[n - 1]) > el.clientWidth - reserve(cut(n))))
        ) {
          n--;
        }
      }
      // Chips past the fit stay laid out (unseen, under the "+N"), so they
      // can be measured.
      for (const [i, c] of list.entries()) {
        c.style.visibility = !open && i >= n ? "hidden" : "";
      }
      const hidden = cut(n);
      firstHidden.current = n;
      const last = list[n - 1];
      const left = last ? end(last) + MORE_GAP : 0;
      const top = last ? last.offsetTop : 0;
      setFit((f) =>
        !hidden
          ? null
          : f?.hidden === hidden && f.left === left && f.top === top
            ? f
            : { hidden, left, top },
      );
    };
    measure();
    // Measure again when the box or any chip changes size (the web font
    // arriving, a line wrapping).
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    for (const c of el.querySelectorAll(":scope > div")) ro.observe(c);
    return () => ro.disconnect();
  }, [open, sig, rows]);

  useEffect(() => {
    const el = ref.current;
    const target = focusNext.current;
    if (!el || target === null) return;
    const to =
      target === "more"
        ? el.querySelector<HTMLElement>(`.${styles.more}`)
        : el
            .querySelectorAll<HTMLElement>(":scope > div:not([data-aux])")
            [target]?.querySelector<HTMLElement>("button");
    // The "+N" shows a render after closing; wait for it.
    if (!to) return;
    focusNext.current = null;
    to.focus();
  });

  return (
    <div
      ref={ref}
      className={cx(styles.clamp, open && styles.open, props.className)}
      style={{ "--rows": rows } as CSSProperties}
    >
      {props.children}
      {!fit ? null : open ? (
        props.onClose ? (
          <button
            type="button"
            className={cx(
              minervaTheme.focusRing,
              minervaTheme.bare,
              styles.less,
            )}
            title="Show fewer"
            aria-label="Show fewer"
            onClick={() => {
              focusNext.current = "more";
              props.onClose?.();
            }}
          >
            <ChevronIcon direction="up" />
          </button>
        ) : null
      ) : (
        <button
          type="button"
          className={cx(minervaTheme.focusRing, minervaTheme.bare, styles.more)}
          style={{ left: fit.left, top: fit.top }}
          title="Show all"
          onClick={() => {
            focusNext.current = firstHidden.current;
            props.onOpen();
          }}
        >
          {`+${fit.hidden}`}
        </button>
      )}
    </div>
  );
}
