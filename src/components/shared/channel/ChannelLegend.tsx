import type { CSSProperties } from "react";
import * as React from "react";
import { ColorPickerPopover } from "@/components/shared/ColorPickerPopover";
import { CursorHint } from "@/components/shared/channel/ChannelVisibilitySwatch";
import { ChevronIcon } from "@/components/shared/common/ChevronIcon";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import {
  isGroupRowVisible,
  isStackVisible,
} from "@/lib/imaging/channelCompositor";
import {
  isMaskChannel,
  VIEWER_INTENSITY_LIMIT_HINT,
} from "@/lib/imaging/channelKind";
import {
  getStackPalettePendingIds,
  subscribeStackPalettePending,
} from "@/lib/imaging/psudoPalette";
import { assignedDisplayHex, rgbToHex } from "@/lib/imaging/sourceChannelStyle";
import type { Channel, ChannelGroupChannel } from "@/lib/stores/documentStore";
import { isMobileDevice } from "@/lib/viewer/isMobileDevice";
import styles from "./ChannelLegend.module.css";

export type LegendChannel = {
  r: number;
  g: number;
  b: number;
  name: string;
  color: string;
  group_uuid: string;
  source_uuid: string;
  channel_uuid: string;
  mask?: boolean;
};

export type LegendEntry =
  | { type: "channel"; channel: LegendChannel }
  | { type: "divider" };

export type LegendSection = {
  imageId: string;
  label: string;
  entries: LegendEntry[];
};

export function legendChannelFromLayer(
  sc: Channel,
  gc: ChannelGroupChannel,
  groupId: string,
): LegendChannel {
  const { r, g, b } = gc.color;
  return {
    r,
    g,
    b,
    name: sc.name,
    color: rgbToHex(gc.color),
    group_uuid: groupId,
    source_uuid: sc.id,
    channel_uuid: gc.id,
    mask: isMaskChannel(sc),
  };
}

export function legendChannelFromSource(
  sc: Channel,
  allChannels: readonly Channel[] = [],
): LegendChannel {
  return {
    r: sc.color?.r ?? 255,
    g: sc.color?.g ?? 255,
    b: sc.color?.b ?? 255,
    name: sc.name,
    color: assignedDisplayHex(sc, allChannels, null) ?? "",
    group_uuid: "",
    source_uuid: sc.id,
    channel_uuid: sc.id,
    mask: isMaskChannel(sc),
  };
}

function LegendRow(props: {
  channel: LegendChannel;
  visible: boolean;
  /** Showing it would pass the viewer's channel limit. */
  blocked: boolean;
  colorPending: boolean;
  onToggle: () => void;
  onColorClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const { channel, visible, blocked, colorPending } = props;
  const name = channel.name;
  const swatchLabel = colorPending
    ? `Optimizing color of ${name}…`
    : `Change color of ${name}`;
  const toggleLabel = `${visible ? "Hide" : "Show"} ${name}`;
  return (
    <div className={styles.legendRowWrap}>
      <div
        className={styles.rowClickArea}
        style={{ opacity: visible ? 1 : 0.55 }}
      >
        {channel.mask ? null : (
          <button
            type="button"
            className={cx(
              minervaTheme.focusRing,
              styles.swatchButton,
              colorPending && minervaTheme.busyOverlay,
            )}
            onClick={props.onColorClick}
            title={swatchLabel}
            aria-label={swatchLabel}
            aria-busy={colorPending || undefined}
          >
            <div
              className={cx(
                styles.swatch,
                channel.color && visible && styles.swatchFilled,
              )}
              style={
                {
                  "--swatch-color": channel.color
                    ? `#${channel.color}`
                    : "#fff",
                } as CSSProperties
              }
            />
          </button>
        )}
        <CursorHint
          enabled={blocked}
          label={VIEWER_INTENSITY_LIMIT_HINT}
          className={styles.nameHint}
        >
          <button
            type="button"
            className={cx(minervaTheme.focusRing, styles.nameButton)}
            onClick={() => {
              if (!blocked) props.onToggle();
            }}
            title={blocked ? undefined : toggleLabel}
            aria-label={blocked ? VIEWER_INTENSITY_LIMIT_HINT : toggleLabel}
            aria-disabled={blocked || undefined}
          >
            <span className={styles.nameSlot}>{name}</span>
          </button>
        </CursorHint>
      </div>
    </div>
  );
}

export const ChannelLegend = (props: {
  sections: LegendSection[];
  channelVisibilities: Record<string, boolean>;
  channelGroupRowVisibilities: Record<string, boolean>;
  toggleChannel: (c: LegendChannel) => void;
  /** False when showing `c` would pass the viewer's channel limit. */
  canShow: (c: LegendChannel) => boolean;
  updateChannel: (
    groupId: string,
    channelId: string,
    c: Partial<ChannelGroupChannel>,
  ) => void;
}) => {
  const { sections } = props;
  const palettePendingIds = React.useSyncExternalStore(
    subscribeStackPalettePending,
    getStackPalettePendingIds,
    getStackPalettePendingIds,
  );
  const [picker, setPicker] = React.useState<{
    channel: LegendChannel;
    anchor: React.RefObject<HTMLElement>;
  } | null>(null);
  /** Phones and tablets start collapsed. A wide frame shows the list either way. */
  const [legendOpen, setLegendOpen] = React.useState(() => !isMobileDevice());

  if (sections.length === 0) {
    return (
      <div className={styles.channelsSection}>
        <div className={styles.channelsSectionHeader}>
          <div className={styles.sectionLabel}>Channels</div>
        </div>
      </div>
    );
  }

  const isVisible = (c: LegendChannel) =>
    c.group_uuid
      ? isGroupRowVisible(props.channelGroupRowVisibilities, c.channel_uuid)
      : isStackVisible(props.channelVisibilities, c.source_uuid);

  return (
    <div
      className={cx(
        styles.channelsSection,
        !legendOpen && styles.channelsCollapsed,
      )}
    >
      <div className={styles.channelsSectionHeader}>
        <button
          type="button"
          className={cx(minervaTheme.focusRing, styles.collapseToggle)}
          aria-expanded={legendOpen}
          onClick={() => {
            if (legendOpen) setPicker(null);
            setLegendOpen((open) => !open);
          }}
        >
          <ChevronIcon direction={legendOpen ? "up" : "down"} />
          <span className={styles.sectionLabel}>Channels</span>
        </button>
        <div className={cx(styles.sectionLabel, styles.sectionLabelStatic)}>
          Channels
        </div>
      </div>
      <div className={styles.legendBody}>
        {sections.map((section) => (
          <div className={styles.imageSection} key={section.imageId}>
            <div className={styles.imageSectionLabel} title={section.label}>
              {section.label}
            </div>
            <div className={styles.channelList}>
              {section.entries.map((entry, entryIdx) => {
                if (entry.type === "divider") {
                  return (
                    <div
                      className={styles.legendDivider}
                      key={`div-${section.imageId}-${entryIdx}`}
                    />
                  );
                }
                const c = entry.channel;
                const visible = isVisible(c);
                return (
                  <LegendRow
                    key={c.channel_uuid}
                    channel={c}
                    visible={visible}
                    blocked={!visible && !props.canShow(c)}
                    colorPending={palettePendingIds.includes(c.source_uuid)}
                    onToggle={() => props.toggleChannel(c)}
                    // A second click closes it.
                    onColorClick={(e) =>
                      setPicker(
                        picker
                          ? null
                          : {
                              channel: c,
                              anchor: { current: e.currentTarget },
                            },
                      )
                    }
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {picker ? (
        <ColorPickerPopover
          anchor={picker.anchor}
          align="start"
          color={picker.channel}
          onClose={() => setPicker(null)}
          onChange={(color) =>
            props.updateChannel(
              picker.channel.group_uuid,
              picker.channel.source_uuid,
              { color },
            )
          }
        />
      ) : null}
    </div>
  );
};

export type ClassLegendSection = {
  channelId: string;
  label: string;
  /** `color` is hex without `#`; `hidden` was turned off from the legend. */
  rows: { name: string; color: string; hidden: boolean }[];
  /** False for a white mask, which draws every class the same. */
  showSwatches: boolean;
};

const CLASS_LEGEND_ROWS = 12;

function ClassLegendList({
  section,
  onToggle,
}: {
  section: ClassLegendSection;
  onToggle: (channelId: string, name: string) => void;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const more = section.rows.length - CLASS_LEGEND_ROWS;
  const rows =
    expanded || more <= 0
      ? section.rows
      : section.rows.slice(0, CLASS_LEGEND_ROWS);
  return (
    <div className={styles.imageSection}>
      <div className={styles.imageSectionLabel} title={section.label}>
        {section.label}
      </div>
      <div className={styles.channelList}>
        {rows.map((row) => {
          const label = row.name.trim() ? row.name : "Unnamed";
          return (
            <div className={styles.legendRowWrap} key={row.name}>
              <div
                className={styles.rowClickArea}
                style={{ opacity: row.hidden ? 0.55 : 1 }}
              >
                <button
                  type="button"
                  className={cx(minervaTheme.focusRing, styles.nameButton)}
                  onClick={() => onToggle(section.channelId, row.name)}
                  title={row.hidden ? `Show ${label}` : `Hide ${label}`}
                  aria-pressed={!row.hidden}
                >
                  {section.showSwatches ? (
                    <div
                      className={cx(
                        styles.swatch,
                        !row.hidden && styles.swatchFilled,
                      )}
                      style={
                        { "--swatch-color": `#${row.color}` } as CSSProperties
                      }
                    />
                  ) : null}
                  <span className={styles.nameSlot}>{label}</span>
                </button>
              </div>
            </div>
          );
        })}
        {more > 0 && !expanded ? (
          <div className={styles.legendRowWrap}>
            <button
              type="button"
              className={cx(minervaTheme.focusRing, styles.nameButton)}
              onClick={() => setExpanded(true)}
            >
              <span className={styles.nameSlot}>+{more} more</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Classes the active waypoint shows, one list per mask with a table.
 * Clicking a class hides or shows it for this session.
 */
export const ClassLegend = ({
  sections,
  onToggle,
}: {
  sections: ClassLegendSection[];
  onToggle: (channelId: string, name: string) => void;
}) => {
  if (sections.length === 0) return null;
  return (
    <div className={styles.channelsSection}>
      <div className={styles.channelsSectionHeader}>
        <div className={styles.sectionLabel}>Classes</div>
      </div>
      <div className={styles.legendBody}>
        {sections.map((section) => (
          <ClassLegendList
            key={section.channelId}
            section={section}
            onToggle={onToggle}
          />
        ))}
      </div>
    </div>
  );
};
