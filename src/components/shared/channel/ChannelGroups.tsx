import * as React from "react";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { TruncatedName } from "@/components/shared/TruncatedName";
import { useAppStore } from "@/lib/stores/appStore";
import { useDocumentStore } from "@/lib/stores/documentStore";
import styles from "./ChannelGroups.module.css";

/**
 * The selected channel group in a box. With others, the box opens a list of
 * them; picking one shows only it. Only rendered when there is a group.
 */
export const ChannelGroups = () => {
  const groups = useDocumentStore((s) => s.channelGroups);
  const activeId = useAppStore((s) => s.activeChannelGroupId);
  const showOnlyChannelGroup = useAppStore((s) => s.showOnlyChannelGroup);
  const [expanded, setExpanded] = React.useState(false);
  // Another group selected (from the list or a waypoint) closes the list.
  const [seenActive, setSeenActive] = React.useState(activeId);
  if (seenActive !== activeId) {
    setSeenActive(activeId);
    setExpanded(false);
  }
  const active = groups.find((g) => g.id === activeId) ?? groups[0];
  const others = groups.filter((g) => g !== active);

  if (others.length === 0) {
    return (
      <TruncatedName
        name={active.name}
        className={cx(styles.box, styles.single)}
      />
    );
  }
  return (
    <div className={styles.wrapRows}>
      <TruncatedName name={active.name} className={styles.trigger}>
        {(text, id) => (
          <button
            type="button"
            id={id}
            className={cx(minervaTheme.focusRing, styles.box)}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <ChevronIcon
              direction={expanded ? "down" : "right"}
              className={styles.chevron}
            />
            {text}
          </button>
        )}
      </TruncatedName>
      {expanded ? (
        <div className={styles.alternateList}>
          {others.map((group) => (
            <button
              key={group.id}
              type="button"
              className={minervaTheme.menuItem}
              onClick={() => showOnlyChannelGroup(group.id)}
            >
              {group.name}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};
