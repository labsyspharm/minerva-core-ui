import { rgbaToHsva } from "@uiw/color-convert";
import * as React from "react";
import {
  ColorPickerPopover,
  colorPickerAnchorPosition,
} from "@/components/shared/ColorPickerPopover";
import { useAuthorChannelNav } from "@/components/shared/channel/AuthorChannelNav";
import {
  ChannelContrastEditor,
  type ChannelContrastEditorProps,
  contrastEditorPropsForGroupRow,
  contrastEditorPropsForSource,
  renderingForSource,
} from "@/components/shared/channel/ChannelContrastEditor";
import { ChannelVisibilitySwatch } from "@/components/shared/channel/ChannelVisibilitySwatch";
import { featureTableRowExtras } from "@/components/shared/channel/FeatureTable";
import { StainPreview } from "@/components/shared/channel/StainPreview";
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
import {
  defaultHeDeconvSplit,
  HE_DECONV_COMPONENTS,
  HE_DECONV_LABELS,
  type HeDeconvComponent,
  type HeDeconvSplit,
  type HeSplitMode,
  type HeStainView,
} from "@/lib/imaging/heDeconvView";
import { heStainColorsForFit } from "@/lib/imaging/heStainColors";
import type { HeStainFit } from "@/lib/imaging/heStainFit";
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
  rgbToHex,
} from "@/lib/imaging/sourceChannelStyle";
import { STAIN_COUNTS_MAX } from "@/lib/imaging/stainTransfer";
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
  | { scope: "group"; groupId: string; rowId: string }
  /** One separated stain of an RGB channel (session state, not the document). */
  | { scope: "he"; sourceId: string; component: HeDeconvComponent };

/** Writes a previewed color to the document (or a separated stain). */
function commitChannelColor(target: ChannelColorTarget) {
  const app = useAppStore.getState();
  const live = app.channelRendering;
  const doc = useDocumentStore.getState();
  if (target.scope === "he") {
    const colorLive = renderingForSource(
      live,
      target.sourceId,
      "color",
      target.component,
    );
    if (colorLive) {
      app.patchHeDeconv(target.sourceId, target.component, {
        color: [colorLive.r, colorLive.g, colorLive.b],
      });
    }
  } else if (target.scope === "source") {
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
  if (target.scope === "he") {
    const live = renderingForSource(
      channelRendering,
      target.sourceId,
      "color",
      target.component,
    );
    if (live) return live;
    const stain =
      useAppStore.getState().heDeconvByChannelId[target.sourceId]?.[
        target.component
      ];
    if (!stain) return null;
    const [r, g, b] = stain.color;
    return { r, g, b };
  }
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
  if (target.scope === "he") {
    useAppStore.getState().setChannelRendering({
      kind: "color",
      sourceChannelId: target.sourceId,
      r,
      g,
      b,
      heComponent: target.component,
    });
    return;
  }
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
  const doc = useDocumentStore.getState();
  const sourceId =
    target.scope === "group"
      ? doc.channelGroups
          .find((group) => group.id === target.groupId)
          ?.channels.find((gc) => gc.id === target.rowId)?.channelId
      : target.scope === "source"
        ? target.sourceId
        : undefined;
  const stain = Boolean(
    sourceId &&
      findSourceChannel(
        flattenImageChannelsInDocumentOrder(doc.images),
        sourceId,
      )?.stain,
  );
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
      footer={stain ? <StainPreview hex={rgbToHex({ r, g, b })} /> : null}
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
  title?: string;
  onClick: () => void;
  /** A CSS-drawn icon, or `icon` for an SVG one. */
  iconClass?: string;
  icon?: React.ReactNode;
  /** A word under the icon. */
  caption?: string;
}) {
  return (
    <button
      type="button"
      className={cx(
        minervaTheme.focusRing,
        styles.maskVizOption,
        props.caption && styles.maskVizOptionCaptioned,
        props.active && styles.maskVizOptionActive,
      )}
      aria-pressed={props.active}
      title={props.title ?? props.label}
      aria-label={props.label}
      onClick={props.onClick}
    >
      {props.icon ?? <span className={props.iconClass} aria-hidden />}
      {props.caption ? (
        <span className={styles.maskVizCaption} aria-hidden>
          {props.caption}
        </span>
      ) : null}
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

/** Hematoxylin and eosin as the stain icons draw them. */
const ICON_HEMATOXYLIN = "#6861ab";
const ICON_EOSIN = "#dc93ad";
/** Hematoxylin's default fluorescence color (`defaultHeDeconvSplit`). */
const ICON_GLOW = "#005aff";

function StainsCombinedIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <title>Recombine stains</title>
      <path d="M6 1.5a4.5 4.5 0 0 0 0 9z" fill={ICON_HEMATOXYLIN} />
      <path d="M6 1.5a4.5 4.5 0 0 1 0 9z" fill={ICON_EOSIN} />
    </svg>
  );
}

function StainsSplitIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <title>Separate stains</title>
      <path d="M4.4 2a4 4 0 0 0 0 8z" fill={ICON_HEMATOXYLIN} />
      <path d="M7.6 2a4 4 0 0 1 0 8z" fill={ICON_EOSIN} />
    </svg>
  );
}

function FluorescenceIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <title>Fluorescence</title>
      <rect
        x="0.5"
        y="0.5"
        width="11"
        height="11"
        fill="#000"
        className={styles.stainIconFrame}
      />
      <circle cx="6" cy="6" r="4" fill={ICON_GLOW} opacity="0.35" />
      <circle cx="6" cy="6" r="2.4" fill={ICON_GLOW} />
    </svg>
  );
}

function BrightfieldIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <title>Brightfield</title>
      <rect
        x="0.5"
        y="0.5"
        width="11"
        height="11"
        fill="#fff"
        className={styles.stainIconFrame}
      />
      <circle cx="6" cy="6" r="2.8" fill={ICON_HEMATOXYLIN} />
    </svg>
  );
}

const HE_MODE_OPTIONS: readonly {
  mode: HeSplitMode;
  label: string;
  title: string;
  Icon: () => React.ReactNode;
}[] = [
  {
    mode: "fluorescence",
    label: "Fluorescence",
    title: "Each stain as an IF channel",
    Icon: FluorescenceIcon,
  },
  {
    mode: "brightfield",
    label: "Brightfield",
    title: "Each stain on white glass",
    Icon: BrightfieldIcon,
  },
];

/** Turning separation off keeps it, so turning it back on restores its settings. */
const lastHeSplits = new Map<string, HeDeconvSplit>();

function setStainsSeparated(sourceId: string, on: boolean) {
  const app = useAppStore.getState();
  const current = app.heDeconvByChannelId[sourceId];
  if (!on && current) lastHeSplits.set(sourceId, current);
  app.setHeDeconv(
    sourceId,
    on ? (lastHeSplits.get(sourceId) ?? defaultHeDeconvSplit()) : null,
  );
}

/**
 * A packed H&E line's stains merged (the scan) or separated, and how
 * separated ones draw; laid out as a mask's Fill and Color toggles.
 */
function HeStainControls(props: { sourceId: string }) {
  const { sourceId } = props;
  const split = useAppStore((s) => s.heDeconvByChannelId[sourceId]);
  return (
    <div className={styles.maskModeControls}>
      <div className={styles.maskModeGroup}>
        <fieldset className={styles.maskVizToggle} aria-label="Stains">
          <MaskVizButton
            active={!split}
            label="Recombine stains"
            icon={<StainsCombinedIcon />}
            caption="Merged"
            onClick={() => {
              if (split) setStainsSeparated(sourceId, false);
            }}
          />
          <MaskVizButton
            active={Boolean(split)}
            label="Separate stains"
            icon={<StainsSplitIcon />}
            caption="Split"
            onClick={() => {
              if (!split) setStainsSeparated(sourceId, true);
            }}
          />
        </fieldset>
        <span className={styles.maskModeGroupLabel}>Stains</span>
      </div>
      {split ? (
        <div className={styles.maskModeGroup}>
          <fieldset
            className={styles.maskVizToggle}
            aria-label="Draw separated stains as"
          >
            {HE_MODE_OPTIONS.map(({ mode, label, title, Icon }) => (
              <MaskVizButton
                key={mode}
                active={split.mode === mode}
                label={label}
                title={title}
                icon={<Icon />}
                caption={label}
                onClick={() => {
                  if (split.mode === mode) return;
                  const app = useAppStore.getState();
                  const current = app.heDeconvByChannelId[sourceId];
                  if (current) app.setHeDeconv(sourceId, { ...current, mode });
                }}
              />
            ))}
          </fieldset>
          <span className={styles.maskModeGroupLabel}>Draw as</span>
        </div>
      ) : null}
    </div>
  );
}

/** Separated stains read as 16-bit IF channels: log₂ bins over 16 bits, log slider. */
const HE_CONTRAST_DISTRIBUTION = {
  id: "",
  YValues: [] as number[],
  XScale: "log" as const,
  YScale: "linear" as const,
  LowerRange: 0,
  UpperRange: 16,
};

function heStainColor(
  stain: HeStainView,
  live: ChannelRendering | null,
  sourceChannelId: string,
  component: HeDeconvComponent,
): Color {
  return (
    renderingForSource(live, sourceChannelId, "color", component) ?? {
      r: stain.color[0],
      g: stain.color[1],
      b: stain.color[2],
    }
  );
}

/** A separated stain's brightfield color: black if toggled, else its fitted one. */
function brightfieldStainColor(
  stain: HeStainView,
  component: HeDeconvComponent,
  fit: HeStainFit | undefined,
): Color {
  if (stain.brightfieldColor) {
    const [r, g, b] = stain.brightfieldColor;
    return { r, g, b };
  }
  return heStainColorsForFit(fit)[component];
}

function heContrastProps(
  sc: Channel,
  component: HeDeconvComponent,
  stain: HeStainView,
  live: ChannelRendering | null,
  yValues: number[],
): ChannelContrastEditorProps {
  const c = heStainColor(stain, live, sc.id, component);
  const liveContrast = renderingForSource(live, sc.id, "contrast", component);
  return {
    groupId: "",
    channelId: `${sc.id}:${component}`,
    sourceChannelId: sc.id,
    channelLabel: HE_DECONV_LABELS[component],
    r: c.r,
    g: c.g,
    b: c.b,
    lowerLimit: liveContrast ? liveContrast.lower : stain.lower,
    upperLimit: liveContrast ? liveContrast.upper : stain.upper,
    distribution: { ...HE_CONTRAST_DISTRIBUTION, YValues: yValues },
    dtypeMax: STAIN_COUNTS_MAX,
    heComponent: component,
  };
}

/**
 * Hematoxylin, eosin and residual lines under a separated H&E line. As
 * fluorescence each is an IF channel (eye, window, color); as brightfield
 * each keeps its fitted color, and only the residual's turns black.
 */
function HeStainLines(props: {
  sc: Channel;
  contrastEditable: boolean;
  onPickColor: (target: ChannelColorTarget, anchor: HTMLElement) => void;
}) {
  const { sc, contrastEditable, onPickColor } = props;
  const split = useAppStore((s) => s.heDeconvByChannelId[sc.id]);
  const fit = useAppStore((s) => s.heStainFitByChannelId[sc.id]);
  const channelRendering = useAppStore((s) => s.channelRendering);
  const patchHeDeconv = useAppStore((s) => s.patchHeDeconv);
  if (!split) return null;
  const brightfield = split.mode === "brightfield";
  return HE_DECONV_COMPONENTS.map((component) => {
    const stain = split[component];
    const label = HE_DECONV_LABELS[component];
    const hex = rgbToHex(
      brightfield
        ? brightfieldStainColor(stain, component, fit)
        : heStainColor(stain, channelRendering, sc.id, component),
    );
    const swatch = (
      <span
        className={styles.stainSwatch}
        style={{ backgroundColor: `#${hex}` }}
        aria-hidden
      />
    );
    const black = Boolean(stain.brightfieldColor);
    return (
      <div key={component} className={styles.channelRowMain}>
        <div className={styles.channelRowTitle}>
          <span className={styles.stainLabel}>
            <ChannelVisibilitySwatch
              visible={stain.visible}
              title={stain.visible ? "Hide" : "Show"}
              ariaLabel={`${stain.visible ? "Hide" : "Show"} ${label}`}
              onClick={() =>
                patchHeDeconv(sc.id, component, { visible: !stain.visible })
              }
            />
            {swatch}
            <span className={styles.stainName}>{label}</span>
          </span>
        </div>
        <div className={styles.channelRowMid}>
          {contrastEditable && stain.visible && !brightfield ? (
            <ChannelContrastEditor
              {...heContrastProps(
                sc,
                component,
                stain,
                channelRendering,
                fit?.stains?.[component]?.histogram ?? [],
              )}
              histogramLoading={!fit}
              onCommitRange={(lower, upper) =>
                patchHeDeconv(sc.id, component, { lower, upper })
              }
            />
          ) : null}
        </div>
        <div className={styles.channelRowTrailing}>
          {!brightfield ? (
            <ChannelColorButton
              busy={false}
              ariaLabel={`Change color of ${label}`}
              onClick={(e) =>
                onPickColor(
                  { scope: "he", sourceId: sc.id, component },
                  e.currentTarget,
                )
              }
            />
          ) : component === "residual" ? (
            <PanelIconButton
              variant="row"
              title={black ? "Fitted color" : "Black"}
              aria-label={`Draw ${label} in ${black ? "its fitted color" : "black"}`}
              aria-pressed={black}
              onClick={() =>
                patchHeDeconv(sc.id, component, {
                  brightfieldColor: black ? undefined : [0, 0, 0],
                })
              }
            >
              {swatch}
            </PanelIconButton>
          ) : null}
        </div>
      </div>
    );
  });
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
  const heSplit = useAppStore((s) => s.heDeconvByChannelId[chip.sourceId]);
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
  // Packed RGB only: the stain shader reads one interleaved channel.
  const he = rgbDisplay && sc.samples === 3 && !props.mid;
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
            ((mask && !props.mid) || he) && styles.channelRowMainMask,
          )}
        >
          <div className={styles.channelRowTitle}>{props.label}</div>
          <div className={styles.channelRowMid}>
            {props.mid ??
              (he ? (
                <HeStainControls sourceId={sc.id} />
              ) : (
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
              ))}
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
        {he && heSplit && chip.visible ? (
          <HeStainLines
            sc={sc}
            contrastEditable={contrastEditable}
            onPickColor={(target, anchor) =>
              setPicking(picking ? null : { target, anchor })
            }
          />
        ) : null}
      </div>
      {picking ? (
        <ChannelColorPicker {...picking} onClose={() => setPicking(null)} />
      ) : null}
    </div>
  );
}
