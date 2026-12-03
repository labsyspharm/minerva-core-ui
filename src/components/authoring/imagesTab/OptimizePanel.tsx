import { useState } from "react";
import { ChannelColorPicker } from "@/components/shared/channel/ChannelEditor";
import { cx } from "@/components/shared/cx";
import ColorIcon from "@/components/shared/icons/annotation-color.svg?react";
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
import { ChipFace } from "./ChannelChip";
import styles from "./Split.module.css";

/**
 * Optimize colors for one group: a row per channel with its chip, a palette
 * (opens the color picker, which locks the color) and a lock. Optimize recolors
 * the unlocked ones. Click away to close.
 */
export function OptimizePanel(props: {
  group: ChannelGroup;
  state: ChannelState;
}) {
  const { group, state } = props;
  const optimizing = useColorTools().optimizing.has(group.id);
  const locked = lockedRows(group);
  const rows = recolorableRows(group, state.sourceChannels);
  const optimizable = canOptimize(group, state.sourceChannels);
  const free = rows.filter((gc) => !locked.has(gc.id)).length;
  // The row whose palette is open. Closing it writes the color and locks the row.
  const [picking, setPicking] = useState<{
    target: { scope: "group"; groupId: string; rowId: string };
    anchor: HTMLElement;
  } | null>(null);
  return (
    <div className={styles.optPanel}>
      <ul className={styles.optRows}>
        {rows.map((gc) => {
          const isLocked = locked.has(gc.id);
          const name = findChannel(state, gc.channelId)?.name ?? "";
          const hex = displayHex(state, gc.channelId, gc);
          return (
            <li key={gc.id} className={styles.optRow}>
              <ChipFace
                name={name}
                hex={hex}
                tone={hex ? "on" : "unassigned"}
              />
              <button
                type="button"
                className={cx(
                  minervaTheme.focusRing,
                  minervaTheme.bare,
                  styles.optIcon,
                )}
                title="Set color"
                aria-label={`Set color of ${name}`}
                aria-expanded={picking?.target.rowId === gc.id}
                disabled={optimizing}
                onClick={(e) => {
                  const anchor = e.currentTarget;
                  setPicking((cur) =>
                    cur?.target.rowId === gc.id
                      ? null
                      : {
                          target: {
                            scope: "group",
                            groupId: group.id,
                            rowId: gc.id,
                          },
                          anchor,
                        },
                  );
                }}
              >
                <ColorIcon aria-hidden />
              </button>
              <button
                type="button"
                className={cx(
                  minervaTheme.focusRing,
                  minervaTheme.bare,
                  styles.optIcon,
                )}
                aria-pressed={isLocked}
                aria-label={`Lock ${name}`}
                title={isLocked ? "Unlock" : "Lock"}
                onClick={() => toggleLock(group.id, gc.id)}
              >
                {isLocked ? (
                  <LockIcon aria-hidden />
                ) : (
                  <LockOpenIcon aria-hidden />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {picking ? (
        <ChannelColorPicker
          key={picking.target.rowId}
          {...picking}
          onClose={() => setPicking(null)}
        />
      ) : null}
      <div className={styles.optFoot}>
        <PanelActionButton
          active
          className={styles.optGo}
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
