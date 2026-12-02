import * as React from "react";
import { AnchoredPopover } from "@/components/shared/AnchoredPopover";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import panel from "@/components/shared/panel/panelShared.module.css";
import type { Channel, ChannelGroup } from "@/lib/stores/documentStore";
import { findSourceChannel } from "@/lib/stores/documentStore";
import styles from "./ChannelGroupPicker.module.css";

/**
 * The selected channel group in a box that opens a list of the groups under
 * it; each option shows a group's name over its channels (the box too, with
 * `showChannels`). With one group there is nothing to pick: the box only
 * names it. Used by the reader legend and the waypoint detail.
 */
export function ChannelGroupPicker(props: {
  groups: ChannelGroup[];
  selected: ChannelGroup;
  sourceChannels: Channel[];
  showChannels?: boolean;
  /** The box's, for a `<label htmlFor>`. */
  id?: string;
  onPick: (groupId: string) => void;
}) {
  const trigger = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(false);
  const single = props.groups.length < 2;
  const label = (group: ChannelGroup, channels: boolean) => (
    <span className={styles.label}>
      {group.name}
      {channels ? (
        <span className={styles.channels}>
          {group.channels
            .map(
              (gc) =>
                findSourceChannel(props.sourceChannels, gc.channelId)?.name,
            )
            .filter(Boolean)
            .join(", ") || "—"}
        </span>
      ) : null}
    </span>
  );
  return (
    <>
      <button
        ref={trigger}
        type="button"
        id={props.id}
        className={cx(minervaTheme.input, styles.trigger)}
        aria-haspopup={single ? undefined : "listbox"}
        aria-expanded={single ? undefined : open}
        disabled={single}
        onClick={() => setOpen(!open)}
      >
        {label(props.selected, Boolean(props.showChannels))}
        {single ? null : (
          <ChevronIcon
            direction={open ? "up" : "down"}
            className={styles.chevron}
          />
        )}
      </button>
      {open ? (
        <AnchoredPopover
          anchor={trigger}
          role="listbox"
          aria-label="Channel groups"
          className={cx(minervaTheme.menu, panel.thinScrollbar, styles.menu)}
          // As wide as its button: long channel lists wrap.
          style={{ width: trigger.current?.offsetWidth }}
          onClose={() => setOpen(false)}
        >
          {props.groups.map((group) => {
            const selected = group.id === props.selected.id;
            return (
              <button
                key={group.id}
                type="button"
                role="option"
                aria-selected={selected}
                className={cx(
                  minervaTheme.menuItem,
                  selected && minervaTheme.selectLeft,
                )}
                onClick={() => {
                  setOpen(false);
                  props.onPick(group.id);
                }}
              >
                {label(group, true)}
              </button>
            );
          })}
        </AnchoredPopover>
      ) : null}
    </>
  );
}
