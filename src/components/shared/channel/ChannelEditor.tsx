import { rgbaToHsva } from "@uiw/color-convert";
import * as React from "react";
import {
  ColorPickerPopover,
  colorPickerAnchorPosition,
} from "@/components/shared/ColorPickerPopover";
import { useAuthorChannelNav } from "@/components/shared/channel/AuthorChannelNav";
import {
  ChannelContrastEditor,
  contrastEditorPropsForGroupRow,
  contrastEditorPropsForSource,
  renderingForSource,
} from "@/components/shared/channel/ChannelContrastEditor";
import { featureTableRowExtras } from "@/components/shared/channel/FeatureTable";
import { cx } from "@/components/shared/cx";
import ColorIcon from "@/components/shared/icons/annotation-color.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import { lockRow } from "@/lib/imaging/channelColorTools";
import {
  isImageChannel,
  isMaskChannel,
  isRgbDisplayChannel,
  type MaskVisualization,
  withReseededRandomColors,
} from "@/lib/imaging/channelKind";
import { getGmmPendingIds, subscribeGmmFit } from "@/lib/imaging/gmmScheduler";
import { sourceDistributionYValuesLength } from "@/lib/imaging/histogramLazy";
import type { ImageChannelChip } from "@/lib/imaging/imageChannelOverview";
import {
  getStackPalettePendingIds,
  subscribeStackPalettePending,
} from "@/lib/imaging/psudoPalette";
import {
  effectiveDisplayColor,
  effectiveMaskVisualization,
  effectiveSourceColor,
  effectiveSourceLimits,
} from "@/lib/imaging/sourceChannelStyle";
import { type ChannelRendering, useAppStore } from "@/lib/stores/appStore";
import type { Color } from "@/lib/stores/documentSchema";
import type { Channel, ChannelGroup } from "@/lib/stores/documentStore";
import {
  findSourceChannel,
  flattenImageChannelsInDocumentOrder,
  useDocumentStore,
} from "@/lib/stores/documentStore";
import { patchSourceChannelOnImages } from "@/lib/stores/storeUtils";
import styles from "./ChannelEditor.module.css";

type ChannelColorTarget =
  | { scope: "source"; sourceId: string }
  | { scope: "group"; groupId: string; rowId: string };

/** Writes a previewed color to the document. */
function commitChannelColor(target: ChannelColorTarget) {
  const live = useAppStore.getState().channelRendering;
  const doc = useDocumentStore.getState();
  if (target.scope === "source") {
    const colorLive = renderingForSource(live, target.sourceId, "color");
    if (colorLive) {
      doc.setImages(
        patchSourceChannelOnImages(doc.images, target.sourceId, {
          color: { r: colorLive.r, g: colorLive.g, b: colorLive.b },
        }),
      );
    }
  } else {
    const groupRow = doc.channelGroups
      .find((g) => g.id === target.groupId)
      ?.channels.find((gc) => gc.id === target.rowId);
    const colorLive = groupRow
      ? renderingForSource(live, groupRow.channelId, "color")
      : null;
    if (colorLive) {
      doc.setChannelGroups(
        doc.channelGroups.map((g) =>
          g.id !== target.groupId
            ? g
            : {
                ...g,
                channels: g.channels.map((gc) =>
                  gc.id === target.rowId
                    ? {
                        ...gc,
                        color: {
                          r: colorLive.r,
                          g: colorLive.g,
                          b: colorLive.b,
                        },
                        awaitingColor: undefined,
                      }
                    : gc,
                ),
              },
        ),
      );
    }
  }
  useAppStore.getState().clearChannelRendering();
}

/** The color `target` shows (its preview, while picking). */
function colorOfTarget(
  target: ChannelColorTarget,
  channelRendering: ChannelRendering | null,
  sourceChannels: Channel[],
  channelGroups: readonly ChannelGroup[],
): Color | null {
  if (target.scope === "source") {
    const live = renderingForSource(channelRendering, target.sourceId, "color");
    if (live) return live;
    const sc = findSourceChannel(sourceChannels, target.sourceId);
    return sc ? effectiveSourceColor(sc, sourceChannels) : null;
  }
  const g = channelGroups.find((x) => x.id === target.groupId);
  const gc = g?.channels.find((c) => c.id === target.rowId);
  if (!gc) return null;
  const sc = findSourceChannel(sourceChannels, gc.channelId);
  return (
    renderingForSource(channelRendering, gc.channelId, "color") ??
    (sc ? effectiveDisplayColor(sc, sourceChannels, gc) : gc.color)
  );
}

function previewLiveColor(target: ChannelColorTarget, { r, g, b }: Color) {
  const doc = useDocumentStore.getState();
  const sourceId =
    target.scope === "source"
      ? target.sourceId
      : doc.channelGroups
          .find((group) => group.id === target.groupId)
          ?.channels.find((gc) => gc.id === target.rowId)?.channelId;
  if (!sourceId) return;
  useAppStore.getState().setChannelRendering({
    kind: "color",
    sourceChannelId: sourceId,
    r,
    g,
    b,
  });
  if (target.scope === "group") lockRow(target.groupId, target.rowId);
}

/**
 * Previews each pick, starting from the color `target` shows; the color is
 * written when it closes (or the line goes).
 */
export function ChannelColorPicker(props: {
  target: ChannelColorTarget;
  anchor: HTMLElement;
  onClose: () => void;
  head?: React.ReactNode;
  body?: React.ReactNode;
}) {
  const [target] = React.useState(() => props.target);
  const [color, setColor] = React.useState(() => {
    const doc = useDocumentStore.getState();
    return colorOfTarget(
      target,
      useAppStore.getState().channelRendering,
      flattenImageChannelsInDocumentOrder(doc.images),
      doc.channelGroups,
    );
  });
  React.useEffect(() => () => commitChannelColor(target), [target]);
  const [position] = React.useState(() =>
    colorPickerAnchorPosition(props.anchor.getBoundingClientRect()),
  );
  if (!color) return null;
  const { r = 0, g = 0, b = 0 } = color;
  return (
    <ColorPickerPopover
      position={position}
      color={rgbaToHsva({ r, g, b, a: 1 })}
      onChange={(c) => {
        const next = { r: c.rgb.r, g: c.rgb.g, b: c.rgb.b };
        setColor(next);
        previewLiveColor(target, next);
      }}
      onClose={props.onClose}
      head={props.head}
      body={props.body}
    />
  );
}

function ChannelColorButton(props: {
  ariaLabel: string;
  busy: boolean;
  onClick: React.MouseEventHandler<HTMLButtonElement>;
}) {
  const { ariaLabel, busy, onClick } = props;
  return (
    <PanelIconButton
      variant="row"
      className={busy ? minervaTheme.busyOverlay : undefined}
      title={busy ? "Optimizing color…" : "Change color"}
      aria-label={busy ? "Optimizing color…" : ariaLabel}
      aria-busy={busy || undefined}
      onClick={onClick}
    >
      <ColorIcon aria-hidden />
    </PanelIconButton>
  );
}

function MaskVizButton(props: {
  active: boolean;
  label: string;
  onClick: () => void;
  iconClass: string;
}) {
  return (
    <button
      type="button"
      className={cx(
        minervaTheme.focusRing,
        styles.maskVizOption,
        props.active && styles.maskVizOptionActive,
      )}
      aria-pressed={props.active}
      title={props.label}
      aria-label={props.label}
      onClick={props.onClick}
    >
      <span className={props.iconClass} aria-hidden />
    </button>
  );
}

function MaskModeControls(props: {
  value: MaskVisualization;
  onChange: (viz: MaskVisualization) => void;
  ariaLabel: string;
  classColors: boolean;
}) {
  const { value, onChange, ariaLabel, classColors } = props;
  const colored = value.color === "random";
  let colorLabel = "Random colors";
  if (classColors) colorLabel = "Class colors";
  else if (colored) colorLabel = "Shuffle colors";
  return (
    <div className={styles.maskModeControls}>
      <div className={styles.maskModeGroup}>
        <fieldset
          className={styles.maskVizToggle}
          aria-label={`${ariaLabel} fill`}
        >
          <MaskVizButton
            active={value.style === "outline"}
            label="Outline"
            iconClass={styles.maskVizIconOutline}
            onClick={() => onChange({ ...value, style: "outline" })}
          />
          <MaskVizButton
            active={value.style === "full"}
            label="Full"
            iconClass={styles.maskVizIconFull}
            onClick={() => onChange({ ...value, style: "full" })}
          />
        </fieldset>
        <span className={styles.maskModeGroupLabel}>Fill</span>
      </div>
      <div className={styles.maskModeGroup}>
        <fieldset
          className={styles.maskVizToggle}
          aria-label={`${ariaLabel} color`}
        >
          <MaskVizButton
            active={value.color === "white"}
            label="White"
            iconClass={styles.maskVizSwatchWhite}
            onClick={() => onChange({ ...value, color: "white" })}
          />
          <MaskVizButton
            active={colored}
            label={colorLabel}
            iconClass={styles.maskVizSwatchRandom}
            onClick={() =>
              onChange(
                classColors
                  ? { ...value, color: "random" }
                  : withReseededRandomColors(value),
              )
            }
          />
        </fieldset>
        <span className={styles.maskModeGroupLabel}>Color</span>
      </div>
    </div>
  );
}

/**
 * A channel's one-line editor, no taller than a chip: `label` (its chip),
 * quiet limits over the histogram (a mask's display instead), color (a
 * mask's feature-table button), then `actions`; an attached table's classes
 * go under it. Key it by `chip.key`, so it starts over when the chip edits
 * another style.
 */
export function ChannelEditor(props: {
  /** The chip it opens from. */
  chip: ImageChannelChip;
  /** The line element's props: its class, and a sortable line's ref and style. */
  root: React.ComponentPropsWithRef<"div">;
  /** Extra controls at the row's end (e.g. a "⋯" with Reset to auto limits). */
  actions?: React.ReactNode;
  /** The row's name slot (the channel's chip, which cuts its name off). */
  label?: React.ReactNode;
  /**
   * In place of its histogram (or a mask's display), e.g. a mode's controls,
   * which pick its color instead of its color button.
   */
  mid?: React.ReactNode;
}) {
  const { chip } = props;
  const editing = useAuthorChannelNav();
  const images = useDocumentStore((s) => s.images);
  const channelGroups = useDocumentStore((s) => s.channelGroups);
  const featureTables = useDocumentStore((s) => s.featureTables);
  const setImagesAndChannelGroups = useDocumentStore(
    (s) => s.setImagesAndChannelGroups,
  );
  const channelRendering = useAppStore((s) => s.channelRendering);
  const palettePendingIds = React.useSyncExternalStore(
    subscribeStackPalettePending,
    getStackPalettePendingIds,
    getStackPalettePendingIds,
  );
  const gmmPendingIds = React.useSyncExternalStore(
    subscribeGmmFit,
    getGmmPendingIds,
    getGmmPendingIds,
  );
  const [picking, setPicking] = React.useState<{
    target: ChannelColorTarget;
    anchor: HTMLElement;
  } | null>(null);
  const sourceChannels = React.useMemo(
    () => flattenImageChannelsInDocumentOrder(images),
    [images],
  );
  const sc = findSourceChannel(sourceChannels, chip.sourceId);
  const gc =
    chip.groupId && chip.groupRowId
      ? (channelGroups
          .find((g) => g.id === chip.groupId)
          ?.channels.find((ch) => ch.id === chip.groupRowId) ?? null)
      : null;
  const distLen = sc ? sourceDistributionYValuesLength(sc) : 0;
  const contrastEditable = editing?.contrastEditable !== false;

  // A boolean, so a document change elsewhere doesn't re-request it. Without
  // a way to load, it never loads (and its handles show).
  const loadable = Boolean(
    editing?.ensureChannelHistograms &&
      sc &&
      isImageChannel(sc) &&
      !isRgbDisplayChannel(sc, sourceChannels),
  );
  // Loading from the first paint, so the handles never show before it.
  const [histogramLoading, setHistogramLoading] = React.useState(
    () => contrastEditable && loadable && distLen === 0,
  );
  React.useEffect(() => {
    if (!contrastEditable || !chip.sourceId || !loadable || distLen > 0) {
      setHistogramLoading(false);
      return;
    }
    let cancelled = false;
    setHistogramLoading(true);
    void editing
      ?.ensureChannelHistograms?.([chip.sourceId])
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setHistogramLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [editing, contrastEditable, chip.sourceId, distLen, loadable]);

  if (!sc) return null;

  const rgbDisplay = isRgbDisplayChannel(sc, sourceChannels);
  const mask = !rgbDisplay && isMaskChannel(sc);
  const table = mask ? featureTableRowExtras(sc.id, featureTables) : null;
  const tableId = mask
    ? featureTables.find((t) => t.sourceChannelId === sc.id)?.id
    : undefined;
  const fitting = gmmPendingIds.includes(sc.id);
  const color = effectiveDisplayColor(sc, sourceChannels, gc);
  const showHistogram = contrastEditable && isImageChannel(sc) && !rgbDisplay;
  const colorTargetForRow: ChannelColorTarget =
    gc && chip.groupId
      ? { scope: "group", groupId: chip.groupId, rowId: gc.id }
      : { scope: "source", sourceId: sc.id };

  const syncMask = (viz: MaskVisualization) => {
    const nextImages = patchSourceChannelOnImages(images, sc.id, {
      maskVisualization: viz,
    });
    const nextGroups = channelGroups.map((g) => ({
      ...g,
      channels: g.channels.map((rowCh) => {
        if (gc) {
          return g.id === chip.groupId && rowCh.id === gc.id
            ? { ...rowCh, maskVisualization: viz }
            : rowCh;
        }
        return rowCh.channelId === sc.id
          ? { ...rowCh, maskVisualization: viz }
          : rowCh;
      }),
    }));
    setImagesAndChannelGroups(nextImages, nextGroups);
  };

  // Opens the picker on the color button; a second click closes it.
  const toggleColor = (el: HTMLElement) =>
    setPicking(picking ? null : { target: colorTargetForRow, anchor: el });

  const contrast = !showHistogram
    ? null
    : gc && chip.groupId
      ? contrastEditorPropsForGroupRow(channelRendering, chip.groupId, gc, sc)
      : contrastEditorPropsForSource(
          channelRendering,
          sc,
          color,
          effectiveSourceLimits(sc),
        );

  return (
    <div {...props.root}>
      <div
        className={cx(styles.channelRow, fitting && minervaTheme.busyOverlay)}
        aria-busy={fitting || undefined}
        title={fitting ? "Fitting contrast…" : undefined}
      >
        <div
          className={cx(
            styles.channelRowMain,
            mask && !props.mid && styles.channelRowMainMask,
          )}
        >
          <div className={styles.channelRowTitle}>{props.label}</div>
          <div className={styles.channelRowMid}>
            {props.mid ?? (
              <>
                {contrast ? (
                  <ChannelContrastEditor
                    {...contrast}
                    histogramLoading={histogramLoading}
                  />
                ) : null}
                {mask ? (
                  <MaskModeControls
                    value={effectiveMaskVisualization(gc ?? sc)}
                    ariaLabel={`Mask display for ${sc.name}`}
                    classColors={tableId != null}
                    onChange={syncMask}
                  />
                ) : null}
              </>
            )}
          </div>
          {/* Palette (a mask's table button in its place) leads the end
              icons, so it spaces like them. */}
          <div className={styles.channelRowTrailing}>
            {table ? (
              table.maskAction
            ) : props.mid || rgbDisplay ? null : (
              <ChannelColorButton
                busy={palettePendingIds.includes(sc.id)}
                ariaLabel={`Change color of ${sc.name}`}
                onClick={(e) => toggleColor(e.currentTarget)}
              />
            )}
            {props.actions}
          </div>
        </div>
        {table?.maskFooter ? (
          <div className={styles.maskControlsPanel}>{table.maskFooter}</div>
        ) : null}
      </div>
      {picking ? (
        <ChannelColorPicker {...picking} onClose={() => setPicking(null)} />
      ) : null}
    </div>
  );
}
