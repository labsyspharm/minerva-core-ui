import * as React from "react";
import {
  ColorPickerPopover,
  colorPickerAnchorPosition,
} from "@/components/shared/ColorPickerPopover";
import { useAuthorChannelNav } from "@/components/shared/channel/AuthorChannelNav";
import { ChannelChip } from "@/components/shared/channel/ChannelChip";
import {
  type ChannelContrastEditorProps,
  contrastEditorPropsForGroupRow,
  contrastEditorPropsForSource,
  renderingForSource,
} from "@/components/shared/channel/ChannelContrastEditor";
import { ChannelRow } from "@/components/shared/channel/ChannelRow";
import rowStyles from "@/components/shared/channel/ChannelRow.module.css";
import { featureTableRowExtras } from "@/components/shared/channel/FeatureTable";
import { StainPreview } from "@/components/shared/channel/StainPreview";
import {
  isImageChannel,
  isMaskChannel,
  isRgbDisplayChannel,
  type MaskVisualization,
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
  assignedDisplayHex,
  effectiveDisplayColor,
  effectiveMaskVisualization,
  effectiveSourceColor,
  effectiveSourceLimits,
  rgbToHex,
} from "@/lib/imaging/sourceChannelStyle";
import { STAIN_COUNTS_MAX } from "@/lib/imaging/stainTransfer";
import { type ChannelRendering, useAppStore } from "@/lib/stores/appStore";
import type { Channel, ChannelGroup } from "@/lib/stores/documentStore";
import {
  findSourceChannel,
  flattenImageChannelsInDocumentOrder,
  useDocumentStore,
} from "@/lib/stores/documentStore";
import { patchSourceChannelOnImages } from "@/lib/stores/storeUtils";

type ChannelColorTarget =
  | { scope: "source"; sourceId: string }
  | { scope: "group"; groupId: string; rowId: string }
  /** One separated stain of an RGB channel (session state, not the document). */
  | { scope: "he"; sourceId: string; component: HeDeconvComponent };

/** Writes a picked color (to the document, or a separated stain); true when there was one. */
function commitChannelColorTarget(target: ChannelColorTarget | null): boolean {
  if (!target) return false;
  let picked = false;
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
      picked = true;
      app.patchHeDeconv(target.sourceId, target.component, {
        color: [colorLive.r, colorLive.g, colorLive.b],
      });
    }
  } else if (target.scope === "source") {
    const colorLive = renderingForSource(live, target.sourceId, "color");
    if (colorLive) {
      picked = true;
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
      picked = true;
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
                      }
                    : gc,
                ),
              },
        ),
      );
    }
  }
  useAppStore.getState().clearChannelRendering();
  return picked;
}

/** A separated stain's brightfield color: black if toggled, else its fitted one. */
function brightfieldStainColor(
  stain: HeStainView,
  component: HeDeconvComponent,
  fit: HeStainFit | undefined,
): { r: number; g: number; b: number } {
  if (stain.brightfieldColor) {
    const [r, g, b] = stain.brightfieldColor;
    return { r, g, b };
  }
  return heStainColorsForFit(fit)[component];
}

function hexForColorTarget(
  target: ChannelColorTarget,
  channelRendering: ChannelRendering | null,
  sourceChannels: Channel[],
  channelGroups: readonly ChannelGroup[],
  heDeconvByChannelId: Record<string, HeDeconvSplit>,
): string | null {
  if (target.scope === "he") {
    const live = renderingForSource(
      channelRendering,
      target.sourceId,
      "color",
      target.component,
    );
    if (live) return rgbToHex(live);
    const stain = heDeconvByChannelId[target.sourceId]?.[target.component];
    if (!stain) return null;
    const [r, g, b] = stain.color;
    return rgbToHex({ r, g, b });
  }
  if (target.scope === "source") {
    const live = renderingForSource(channelRendering, target.sourceId, "color");
    if (live) return rgbToHex(live);
    const sc = findSourceChannel(sourceChannels, target.sourceId);
    if (!sc) return null;
    return rgbToHex(effectiveSourceColor(sc, sourceChannels));
  }
  const g = channelGroups.find((x) => x.id === target.groupId);
  const gc = g?.channels.find((c) => c.id === target.rowId);
  if (!gc) return null;
  const sc = findSourceChannel(sourceChannels, gc.channelId);
  const live = renderingForSource(channelRendering, gc.channelId, "color");
  if (live) return rgbToHex(live);
  return rgbToHex(
    sc ? effectiveDisplayColor(sc, sourceChannels, gc) : gc.color,
  );
}

function sourceIdForColorTarget(
  target: ChannelColorTarget,
  channelGroups: readonly ChannelGroup[],
): string | undefined {
  if (target.scope !== "group") return target.sourceId;
  return channelGroups
    .find((group) => group.id === target.groupId)
    ?.channels.find((gc) => gc.id === target.rowId)?.channelId;
}

function previewLiveColor(target: ChannelColorTarget, hex: string) {
  const raw = hex.replace(/^#/, "").slice(0, 6);
  if (raw.length < 6) return;
  const r = Number.parseInt(raw.slice(0, 2), 16);
  const g = Number.parseInt(raw.slice(2, 4), 16);
  const b = Number.parseInt(raw.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return;
  const sourceId = sourceIdForColorTarget(
    target,
    useDocumentStore.getState().channelGroups,
  );
  if (!sourceId) return;
  useAppStore.getState().setChannelRendering({
    kind: "color",
    sourceChannelId: sourceId,
    r,
    g,
    b,
    ...(target.scope === "he" ? { heComponent: target.component } : {}),
  });
}

function ChannelColorPicker(props: {
  target: ChannelColorTarget | null;
  position: { top: number; left: number } | null;
  commit: (target: ChannelColorTarget | null) => void;
  onDismiss: () => void;
}) {
  const { target, position, onDismiss } = props;
  const commitRef = React.useRef(props.commit);
  commitRef.current = props.commit;
  const images = useDocumentStore((s) => s.images);
  const channelGroups = useDocumentStore((s) => s.channelGroups);
  const channelRendering = useAppStore((s) => s.channelRendering);
  const heDeconvByChannelId = useAppStore((s) => s.heDeconvByChannelId);
  const targetRef = React.useRef(target);
  targetRef.current = target;

  const sourceChannels = React.useMemo(
    () => flattenImageChannelsInDocumentOrder(images),
    [images],
  );
  const hex = target
    ? hexForColorTarget(
        target,
        channelRendering,
        sourceChannels,
        channelGroups,
        heDeconvByChannelId,
      )
    : null;
  const targetSourceId = target
    ? sourceIdForColorTarget(target, channelGroups)
    : undefined;
  const stain = Boolean(
    targetSourceId && findSourceChannel(sourceChannels, targetSourceId)?.stain,
  );

  React.useEffect(
    () => () => {
      commitRef.current(targetRef.current);
    },
    [],
  );

  const close = () => {
    props.commit(target);
    targetRef.current = null;
    onDismiss();
  };

  return (
    <ColorPickerPopover
      position={target && position && hex ? position : null}
      onClose={close}
      color={`#${hex ?? "000000"}`}
      showAlpha={false}
      footer={stain && hex ? <StainPreview hex={hex} /> : null}
      onChange={(c) => {
        if (!target) return;
        previewLiveColor(target, c.hex);
      }}
    />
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
): { r: number; g: number; b: number } {
  const liveColor = renderingForSource(
    live,
    sourceChannelId,
    "color",
    component,
  );
  if (liveColor) return { r: liveColor.r, g: liveColor.g, b: liveColor.b };
  return { r: stain.color[0], g: stain.color[1], b: stain.color[2] };
}

function heDeconvContrastEditorProps(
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

/** Turning separation off keeps it, so turning it back on restores its settings. */
const lastHeSplits = new Map<string, HeDeconvSplit>();

/**
 * The recombine / separate stains toggle, and how separated stains draw, for
 * a packed RGB channel's row (the stain shader reads one packed RGB channel;
 * planar RGB images get none).
 */
function heSplitToggleProps(
  sc: Channel | undefined,
  sourceChannels: readonly Channel[],
  split: HeDeconvSplit | undefined,
): {
  heSplit?: boolean;
  onHeSplitChange?: (split: boolean) => void;
  heMode?: HeSplitMode;
  onHeModeChange?: (mode: HeSplitMode) => void;
} {
  if (!sc || sc.samples !== 3 || !isRgbDisplayChannel(sc, sourceChannels)) {
    return {};
  }
  const id = sc.id;
  return {
    heSplit: Boolean(split),
    onHeSplitChange: (on) => {
      const app = useAppStore.getState();
      const current = app.heDeconvByChannelId[id];
      if (!on && current) lastHeSplits.set(id, current);
      app.setHeDeconv(
        id,
        on ? (lastHeSplits.get(id) ?? defaultHeDeconvSplit()) : null,
      );
    },
    heMode: split?.mode,
    onHeModeChange: (mode) => {
      const app = useAppStore.getState();
      const current = app.heDeconvByChannelId[id];
      if (current) app.setHeDeconv(id, { ...current, mode });
    },
  };
}

/**
 * Hematoxylin, eosin and residual rows of an RGB channel whose stains are
 * separated, each with its own chip (its eye). As fluorescence each is an IF
 * channel (color, a window over its signal); as brightfield each keeps its
 * fitted color and density, so only visibility is left to set.
 */
function HeStainRows(props: {
  sc: Channel;
  contrastEditable: boolean;
  look?: "inline" | "compact";
  onPickColor: (target: ChannelColorTarget, anchor: DOMRect) => void;
}) {
  const { sc, contrastEditable, onPickColor } = props;
  const split = useAppStore((s) => s.heDeconvByChannelId[sc.id]);
  const fit = useAppStore((s) => s.heStainFitByChannelId[sc.id]);
  const channelRendering = useAppStore((s) => s.channelRendering);
  const patchHeDeconv = useAppStore((s) => s.patchHeDeconv);
  if (!split) return null;
  const brightfield = split.mode === "brightfield";
  return (
    <ul className={rowStyles.heStainList}>
      {HE_DECONV_COMPONENTS.map((component) => {
        const stain = split[component];
        const label = HE_DECONV_LABELS[component];
        // As brightfield the residual's swatch toggles it between its fitted
        // hue and black (neutral debris); hematoxylin and eosin stay fitted.
        const toggleBlack = brightfield && component === "residual";
        const hex = rgbToHex(
          brightfield
            ? brightfieldStainColor(stain, component, fit)
            : heStainColor(stain, channelRendering, sc.id, component),
        );
        return (
          <li key={component}>
            <ChannelRow
              visible={stain.visible}
              look={props.look}
              label={
                <ChannelChip
                  name={label}
                  hex={hex}
                  tone={stain.visible ? "on" : "outlined"}
                  pressed={stain.visible}
                  ariaLabel={`${stain.visible ? "Hide" : "Show"} ${label}`}
                  onClick={() =>
                    patchHeDeconv(sc.id, component, { visible: !stain.visible })
                  }
                />
              }
              {...(brightfield && !toggleBlack
                ? { fixedColorHex: hex }
                : toggleBlack
                  ? {
                      colorHex: hex,
                      colorTitle: stain.brightfieldColor
                        ? `Draw ${label} in its fitted color`
                        : `Draw ${label} in black`,
                      colorAriaLabel: stain.brightfieldColor
                        ? `Draw ${label} in its fitted color`
                        : `Draw ${label} in black`,
                      onColorClick: (
                        e: React.MouseEvent<HTMLButtonElement>,
                      ) => {
                        e.stopPropagation();
                        patchHeDeconv(sc.id, component, {
                          brightfieldColor: stain.brightfieldColor
                            ? undefined
                            : [0, 0, 0],
                        });
                      },
                    }
                  : {
                      colorHex: hex,
                      colorAriaLabel: `Change color of ${label}`,
                      onColorClick: (
                        e: React.MouseEvent<HTMLButtonElement>,
                      ) => {
                        e.stopPropagation();
                        onPickColor(
                          { scope: "he", sourceId: sc.id, component },
                          e.currentTarget.getBoundingClientRect(),
                        );
                      },
                    })}
              contrast={
                contrastEditable && stain.visible && !brightfield
                  ? {
                      ...heDeconvContrastEditorProps(
                        sc,
                        component,
                        stain,
                        channelRendering,
                        fit?.stains?.[component]?.histogram ?? [],
                      ),
                      histogramLoading: !fit,
                      onCommitRange: (lower, upper) =>
                        patchHeDeconv(sc.id, component, { lower, upper }),
                    }
                  : undefined
              }
            />
          </li>
        );
      })}
    </ul>
  );
}

export function ChannelEditor(props: {
  /** `visible` fills the color swatch; its eye is the chip it opens from. */
  chip: ImageChannelChip;
  /** See `ChannelRow`'s `look`. */
  look?: "inline" | "compact";
  /** Extra controls at the row's end (e.g. a "⋯" with Reset to auto limits). */
  actions?: React.ReactNode;
  /** The row's name slot; see `ChannelRow`'s `label`. */
  label?: React.ReactNode;
  /** A color was picked for a group's row (e.g. to lock it). */
  onGroupColorPicked?: (groupId: string, rowId: string) => void;
}) {
  const { chip } = props;
  const nav = useAuthorChannelNav();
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
  const [colorTarget, setColorTarget] =
    React.useState<ChannelColorTarget | null>(null);
  const [colorPos, setColorPos] = React.useState<{
    top: number;
    left: number;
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
  const contrastEditable = nav?.contrastEditable !== false;

  // A boolean, so a document change elsewhere doesn't re-request it. Without
  // a way to load, it never loads (and its handles show).
  const loadable = Boolean(
    nav?.ensureChannelHistograms &&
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
    void nav
      ?.ensureChannelHistograms?.([chip.sourceId])
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setHistogramLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [nav, contrastEditable, chip.sourceId, distLen, loadable]);

  if (!sc) return null;

  const rgbDisplay = isRgbDisplayChannel(sc, sourceChannels);
  const color = effectiveDisplayColor(sc, sourceChannels, gc);
  const hex = assignedDisplayHex(sc, sourceChannels, gc, channelRendering);
  const palettePending = palettePendingIds.includes(sc.id);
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

  const commitColor = (target: ChannelColorTarget | null) => {
    if (commitChannelColorTarget(target) && target?.scope === "group") {
      props.onGroupColorPicked?.(target.groupId, target.rowId);
    }
  };

  const openColor = (target: ChannelColorTarget, anchor: DOMRect) => {
    commitColor(colorTarget);
    setColorTarget(target);
    setColorPos(colorPickerAnchorPosition(anchor));
  };

  const contrast = showHistogram
    ? gc && chip.groupId
      ? {
          ...contrastEditorPropsForGroupRow(
            channelRendering,
            chip.groupId,
            gc,
            sc,
          ),
          histogramLoading,
        }
      : {
          ...contrastEditorPropsForSource(
            channelRendering,
            sc,
            color,
            effectiveSourceLimits(sc),
          ),
          histogramLoading,
        }
    : undefined;

  return (
    <>
      <ChannelRow
        visible={chip.visible}
        fitting={gmmPendingIds.includes(sc.id)}
        look={props.look}
        label={props.label}
        trailing={props.actions}
        contrast={contrast}
        {...(rgbDisplay ? heSplitToggleProps(sc, sourceChannels, heSplit) : {})}
        {...(!rgbDisplay && isMaskChannel(sc)
          ? {
              isMask: true as const,
              maskVisualization: effectiveMaskVisualization(gc ?? sc),
              maskAriaLabel: `Mask display for ${sc.name}`,
              ...featureTableRowExtras(sc.id, featureTables),
              onMaskVisualizationChange: syncMask,
            }
          : !rgbDisplay
            ? {
                busy: palettePending,
                colorHex: hex,
                colorAriaLabel: `Change color of ${sc.name}`,
                onColorClick: (e: React.MouseEvent<HTMLButtonElement>) => {
                  e.stopPropagation();
                  openColor(
                    colorTargetForRow,
                    e.currentTarget.getBoundingClientRect(),
                  );
                },
              }
            : {})}
      />
      {rgbDisplay && chip.visible && heSplit ? (
        <HeStainRows
          sc={sc}
          contrastEditable={contrastEditable}
          look={props.look}
          onPickColor={openColor}
        />
      ) : null}
      {colorTarget && colorPos ? (
        <ChannelColorPicker
          target={colorTarget}
          position={colorPos}
          commit={commitColor}
          onDismiss={() => {
            setColorTarget(null);
            setColorPos(null);
          }}
        />
      ) : null}
    </>
  );
}
