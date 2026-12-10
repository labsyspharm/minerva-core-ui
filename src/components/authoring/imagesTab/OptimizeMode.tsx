import { useEffect, useRef, useState } from "react";
import { ChannelColorPicker } from "@/components/shared/channel/ChannelEditor";
import { cx } from "@/components/shared/cx";
import CloseIcon from "@/components/shared/icons/close.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import {
  PanelActionButton,
  PanelIconButton,
} from "@/components/shared/panel/PanelButtons";
import panel from "@/components/shared/panel/panelShared.module.css";
import {
  canOptimize,
  lockedRows,
  lockRow,
  OPTIMIZE_NEEDS,
  optimizeGroupColors,
  recolorableRows,
  setHint,
  useColorTools,
} from "@/lib/imaging/channelColorTools";
import type { ChannelState } from "@/lib/imaging/channelState";
import { type ColorName, namesStarting } from "@/lib/imaging/colorHints";
import type { ChannelGroup } from "@/lib/stores/documentStore";
import styles from "./Split.module.css";

/** Over the open group's RecolorSlots. */
export function OptimizeHead() {
  return (
    <div className={styles.optHead}>
      <span className={styles.lockCol}>Lock</span>
      <span>Pick or name a color (optional)</span>
    </div>
  );
}

type Tab = "Color" | "Name";

/**
 * A line's lock and color for Optimize colors, in its histogram's place.
 * Its picker picks a color, which locks it, or names one to aim for; either
 * replaces the other. A name disables the lock switch.
 */
export function RecolorSlot(props: {
  groupId: string;
  rowId: string;
  name: string;
  hex: string;
  recolorable: boolean;
}) {
  const { groupId, rowId } = props;
  const tools = useColorTools();
  const locked = Boolean(tools.locks.get(groupId)?.has(rowId));
  const hint = tools.hints.get(groupId)?.get(rowId);
  const disabled = !props.recolorable || tools.optimizing.has(groupId);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [tab, setTab] = useState<Tab>("Color");
  return (
    <div
      className={styles.recolorSlot}
      title={props.recolorable ? undefined : "Not for RGB images or masks"}
    >
      <span className={styles.lockCol}>
        <button
          type="button"
          role="switch"
          aria-checked={locked}
          aria-label={`Lock color of ${props.name}`}
          className={cx(minervaTheme.focusRing, styles.lockSwitch)}
          title={hint ? "Clear the name to lock" : undefined}
          disabled={disabled || Boolean(hint)}
          onClick={() => lockRow(groupId, rowId, !locked)}
        />
      </span>
      <span className={styles.aimWrap}>
        <button
          type="button"
          className={cx(
            minervaTheme.focusRing,
            styles.aimField,
            hint?.missed && styles.aimMissed,
          )}
          aria-haspopup="dialog"
          aria-expanded={Boolean(anchor)}
          aria-label={`Color for ${props.name}`}
          title={
            hint?.missed
              ? `Couldn't make ${props.name} ${hint.name}`
              : undefined
          }
          disabled={disabled}
          onClick={(e) => {
            if (anchor) return setAnchor(null);
            setTab(hint ? "Name" : "Color");
            setAnchor(e.currentTarget);
          }}
        >
          {locked ? (
            <>
              <span
                className={styles.lockDot}
                style={{ background: `#${props.hex}` }}
              />
              <span className={styles.aimText}>#{props.hex.toUpperCase()}</span>
            </>
          ) : hint ? (
            <span className={styles.aimText}>{hint.name}</span>
          ) : (
            <span className={cx(styles.aimText, styles.aimNone)}>
              No preference
            </span>
          )}
        </button>
        {(locked || hint) && !disabled ? (
          <button
            type="button"
            className={cx(minervaTheme.bare, styles.aimClear)}
            title="Clear"
            aria-label={`Clear color for ${props.name}`}
            onClick={() => lockRow(groupId, rowId, false)}
          >
            <CloseIcon aria-hidden />
          </button>
        ) : null}
      </span>
      {anchor ? (
        <ChannelColorPicker
          target={{ scope: "group", groupId, rowId }}
          anchor={anchor}
          onClose={() => setAnchor(null)}
          head={<PickTabs tab={tab} onTab={setTab} />}
          body={
            tab === "Name" ? (
              <NameList
                current={hint?.name}
                onPick={(name) => {
                  setHint(groupId, rowId, name);
                  setAnchor(null);
                }}
              />
            ) : undefined
          }
        />
      ) : null}
    </div>
  );
}

function PickTabs(props: { tab: Tab; onTab: (tab: Tab) => void }) {
  return (
    <div role="tablist" className={styles.pickTabs}>
      {(["Color", "Name"] as const).map((t) => (
        <button
          key={t}
          type="button"
          role="tab"
          aria-selected={props.tab === t}
          className={cx(minervaTheme.focusRing, styles.pickTab)}
          onClick={() => props.onTab(t)}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

/** Color names to aim at, filtered as you type; Enter takes the first. */
function NameList(props: {
  current?: ColorName;
  onPick: (name: ColorName) => void;
}) {
  const [query, setQuery] = useState("");
  const names = namesStarting(query);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);
  return (
    <div className={styles.nameBody}>
      <input
        ref={input}
        className={cx(minervaTheme.input, styles.nameFilter)}
        placeholder="Filter"
        aria-label="Filter color names"
        spellCheck={false}
        autoComplete="off"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && names[0]) props.onPick(names[0]);
        }}
      />
      <div
        role="listbox"
        aria-label="Color names"
        className={cx(styles.nameList, panel.thinScrollbar)}
      >
        {names.map((name) => (
          <button
            key={name}
            type="button"
            role="option"
            aria-selected={name === props.current}
            className={cx(minervaTheme.menuItem, styles.nameOption)}
            onClick={() => props.onPick(name)}
          >
            {name}
          </button>
        ))}
        {names.length ? null : (
          <div className={cx(styles.noMatch, styles.nameNone)}>No matches.</div>
        )}
      </div>
    </div>
  );
}

/** Optimize colors and an X to stop, in place of the open group's "⋯". */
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
      ? "Nothing to recolor"
      : `${free} to recolor${kept ? `, ${kept} kept` : ""}`;
  return (
    <>
      <PanelActionButton
        className={styles.optRun}
        disabled={!optimizable || free === 0 || running}
        aria-busy={running || undefined}
        title={running ? "Optimizing…" : note}
        onClick={() => void optimizeGroupColors(group.id)}
      >
        Optimize colors
      </PanelActionButton>
      <PanelIconButton
        variant="row"
        title="Done"
        aria-label="Done optimizing colors"
        onClick={props.onDone}
      >
        <CloseIcon aria-hidden />
      </PanelIconButton>
    </>
  );
}
