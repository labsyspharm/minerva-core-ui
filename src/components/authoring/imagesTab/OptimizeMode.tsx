import { useEffect, useId, useRef, useState } from "react";
import { AnchoredPopover } from "@/components/shared/AnchoredPopover";
import { cx } from "@/components/shared/cx";
import CloseIcon from "@/components/shared/icons/close.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelActionButton } from "@/components/shared/panel/PanelButtons";
import panel from "@/components/shared/panel/panelShared.module.css";
import {
  canOptimize,
  lockedRows,
  OPTIMIZE_NEEDS,
  optimizeGroupColors,
  recolorableRows,
  setHint,
  toggleLock,
  useColorTools,
} from "@/lib/imaging/channelColorTools";
import type { ChannelState } from "@/lib/imaging/channelState";
import {
  type ColorName,
  colorName,
  namesStarting,
} from "@/lib/imaging/colorHints";
import type { ChannelGroup } from "@/lib/stores/documentStore";
import styles from "./Split.module.css";

const FIXED = "Optimize colors doesn't recolor RGB images or masks";

/** Keep / Recolor and a color name, in a line's histogram place. */
export function RecolorSlot(props: {
  groupId: string;
  rowId: string;
  name: string;
  recolorable: boolean;
}) {
  const { groupId, rowId } = props;
  const tools = useColorTools();
  const keep =
    !props.recolorable || Boolean(tools.locks.get(groupId)?.has(rowId));
  const running = tools.optimizing.has(groupId);
  const title = props.recolorable ? undefined : FIXED;
  const option = (label: string, on: boolean) => (
    <button
      type="button"
      className={minervaTheme.focusRing}
      aria-pressed={on === keep}
      title={title}
      onClick={() => {
        if (on !== keep) toggleLock(groupId, rowId);
      }}
    >
      {label}
    </button>
  );
  return (
    <div className={styles.recolorSlot}>
      <fieldset
        className={styles.recolorToggle}
        aria-label={`Optimize colors: ${props.name}`}
        disabled={!props.recolorable || running}
        title={title}
      >
        {option("Keep", true)}
        {option("Recolor", false)}
      </fieldset>
      <NameField
        groupId={groupId}
        rowId={rowId}
        name={props.name}
        hint={tools.hints.get(groupId)?.get(rowId)}
        missed={Boolean(tools.missed.get(groupId)?.has(rowId))}
        kept={keep}
        disabled={!props.recolorable || running}
      />
    </div>
  );
}

/**
 * A combobox of color names. Typing filters the list and fills in the first
 * match; Enter or blur commits, Escape reverts.
 */
function NameField(props: {
  groupId: string;
  rowId: string;
  name: string;
  hint?: ColorName;
  missed: boolean;
  kept: boolean;
  disabled: boolean;
}) {
  const { groupId, rowId } = props;
  const hint = props.hint ?? "";
  // null while the list is closed.
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const ref = useRef<HTMLInputElement>(null);
  const listId = useId();
  const options = query === null ? [] : namesStarting(query);
  const open = options.length > 0;
  const invalid = Boolean(query?.trim()) && !open;
  // A palette pick clears the name from outside.
  useEffect(() => {
    const input = ref.current;
    if (input && input !== document.activeElement) input.value = hint;
  }, [hint]);
  useEffect(() => {
    if (!open || active < 0) return;
    document
      .getElementById(`${listId}-${active}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);
  const close = () => {
    setQuery(null);
    setActive(-1);
  };
  const take = (input: HTMLInputElement, name?: ColorName) => {
    if ((name ?? "") !== hint) setHint(groupId, rowId, name ?? null);
    input.value = name ?? "";
    close();
  };
  const commit = (input: HTMLInputElement) => {
    const text = input.value.trim();
    const name = colorName(text);
    if (text && !name) return false;
    take(input, name);
    return true;
  };
  const revert = (input: HTMLInputElement) => {
    input.value = hint;
    close();
  };
  return (
    <span className={cx(styles.nameWrap, props.kept && styles.nameKept)}>
      <input
        ref={ref}
        className={cx(
          styles.nameField,
          minervaTheme.focusRing,
          (invalid || props.missed) && styles.nameOff,
        )}
        defaultValue={hint}
        placeholder="Any color"
        spellCheck={false}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="both"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={
          open && active >= 0 ? `${listId}-${active}` : undefined
        }
        aria-label={`Color for ${props.name} to aim at`}
        aria-invalid={invalid || undefined}
        disabled={props.disabled}
        title={
          invalid
            ? "Not a color name Optimize knows"
            : props.missed && hint
              ? `Optimize couldn't make ${props.name} ${hint}`
              : "A color name for Optimize to aim at, like red or light blue"
        }
        onClick={() => {
          if (query === null) setQuery("");
        }}
        onChange={(e) => {
          const input = e.currentTarget;
          const typed = input.value;
          setQuery(typed);
          const first = typed.trim() ? namesStarting(typed, 1)[0] : undefined;
          const fill =
            (e.nativeEvent as InputEvent).inputType === "insertText" &&
            input.selectionStart === typed.length &&
            first?.startsWith(typed.toLowerCase());
          if (first && fill) {
            input.value = first;
            input.setSelectionRange(typed.length, first.length);
          }
          setActive(fill ? 0 : -1);
        }}
        onBlur={(e) => {
          if (!commit(e.currentTarget)) revert(e.currentTarget);
        }}
        onKeyDown={(e) => {
          const input = e.currentTarget;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const list = open ? options : namesStarting("");
            const step = e.key === "ArrowDown" ? 1 : -1;
            const next =
              active < 0
                ? step > 0
                  ? 0
                  : list.length - 1
                : (active + step + list.length) % list.length;
            if (!open) setQuery("");
            setActive(next);
            input.value = list[next];
          }
          if (e.key === "Enter") commit(input);
          // With nothing to revert, Escape falls through and ends the mode.
          if (e.key === "Escape" && (open || input.value !== hint)) {
            e.preventDefault();
            revert(input);
          }
        }}
      />
      {/* Hidden by CSS while the field is empty. */}
      <button
        type="button"
        tabIndex={-1}
        className={cx(minervaTheme.bare, styles.nameClear)}
        title="Clear"
        aria-label={`Clear color for ${props.name}`}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          if (ref.current) take(ref.current);
        }}
      >
        <CloseIcon aria-hidden />
      </button>
      {open ? (
        <AnchoredPopover
          role="listbox"
          id={listId}
          aria-label="Color names"
          anchor={ref}
          align="start"
          onClose={close}
          className={cx(
            minervaTheme.menuFixed,
            styles.nameList,
            panel.thinScrollbar,
          )}
        >
          {options.map((name, i) => (
            <button
              key={name}
              id={`${listId}-${i}`}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={i === active}
              className={cx(minervaTheme.menuItem, styles.nameOption)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (ref.current) take(ref.current, name);
              }}
            >
              {name}
            </button>
          ))}
        </AnchoredPopover>
      ) : null}
    </span>
  );
}

/** Done and Optimize colors, on the open group's line while optimizing. */
export function OptimizeActions(props: {
  group: ChannelGroup;
  state: ChannelState;
  onDone: () => void;
}) {
  const { group, state } = props;
  const running = useColorTools().optimizing.has(group.id);
  const locked = lockedRows(group);
  const free = recolorableRows(group, state.sourceChannels).filter(
    (gc) => !locked.has(gc.id),
  ).length;
  const kept = group.channels.length - free;
  const optimizable = canOptimize(group, state.sourceChannels);
  const note = !optimizable
    ? OPTIMIZE_NEEDS
    : free === 0
      ? "Every color is set to Keep"
      : `${free} to recolor${kept ? `, ${kept} kept` : ""}`;
  return (
    <>
      <PanelActionButton className={styles.optAct} onClick={props.onDone}>
        Done
      </PanelActionButton>
      <PanelActionButton
        className={cx(styles.optAct, styles.optRun)}
        disabled={!optimizable || free === 0 || running}
        aria-busy={running || undefined}
        title={running ? "Optimizing…" : note}
        onClick={() => void optimizeGroupColors(group.id)}
      >
        Optimize colors
      </PanelActionButton>
    </>
  );
}
