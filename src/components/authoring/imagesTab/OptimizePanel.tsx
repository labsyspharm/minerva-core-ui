import { ChipFace } from "@/components/shared/channel/ChannelChip";
import { cx } from "@/components/shared/cx";
import LockIcon from "@/components/shared/icons/lock.svg?react";
import LockOpenIcon from "@/components/shared/icons/lock-open.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelActionButton } from "@/components/shared/panel/PanelButtons";
import {
  canOptimize,
  lockedRows,
  OPTIMIZE_NEEDS,
  optimizeGroupColors,
  recolorableRows,
  toggleLock,
  useColorTools,
} from "@/lib/imaging/channelColorTools";
import {
  type ChannelState,
  displayHex,
  findChannel,
} from "@/lib/imaging/channelState";
import type { ChannelGroup } from "@/lib/stores/documentStore";
import styles from "./Split.module.css";

/**
 * Optimize colors for one group: the channels it recolors as chips, each a
 * toggle that locks its color, and Optimize, which recolors the unlocked
 * ones. It stays open, so colors can be locked and optimized again until Done.
 */
export function OptimizePanel(props: {
  group: ChannelGroup;
  state: ChannelState;
  onDone: () => void;
}) {
  const { group, state } = props;
  const optimizing = useColorTools().optimizing.has(group.id);
  const locked = lockedRows(group);
  const rows = recolorableRows(group, state.sourceChannels);
  const optimizable = canOptimize(group, state.sourceChannels);
  const free = rows.filter((gc) => !locked.has(gc.id)).length;
  return (
    <div className={styles.optPanel}>
      <div className={styles.optHead}>Optimize colors</div>
      <p className={styles.optHint}>Locked colors stay.</p>
      <ul className={styles.optRows}>
        {rows.map((gc) => {
          const isLocked = locked.has(gc.id);
          const hex = displayHex(state, gc.channelId, gc);
          return (
            <li key={gc.id}>
              <button
                type="button"
                className={cx(minervaTheme.menuItem, styles.optRow)}
                aria-pressed={isLocked}
                title={isLocked ? "Unlock color" : "Lock color"}
                onClick={() => toggleLock(group.id, gc.id)}
              >
                <ChipFace
                  name={findChannel(state, gc.channelId)?.name ?? ""}
                  hex={hex}
                  tone={hex ? "on" : "unassigned"}
                />
                {isLocked ? (
                  <LockIcon aria-hidden className={styles.optLock} />
                ) : (
                  <LockOpenIcon aria-hidden className={styles.optLock} />
                )}
                {isLocked ? "Locked" : null}
              </button>
            </li>
          );
        })}
      </ul>
      <div className={styles.optFoot}>
        <PanelActionButton onClick={props.onDone}>Done</PanelActionButton>
        <PanelActionButton
          active
          disabled={!optimizable || free === 0 || optimizing}
          aria-busy={optimizing || undefined}
          title={
            !optimizable
              ? OPTIMIZE_NEEDS
              : free === 0
                ? "Every color is locked"
                : undefined
          }
          onClick={() => void optimizeGroupColors(group.id)}
        >
          {optimizing ? "Optimizing…" : "Optimize"}
        </PanelActionButton>
      </div>
    </div>
  );
}
