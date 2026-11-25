import * as React from "react";
import {
  ColorPickerPopover,
  colorPickerAnchorPosition,
} from "@/components/shared/ColorPickerPopover";
import { useAuthorChannelNav } from "@/components/shared/channel/AuthorChannelNav";
import {
  contrastEditorPropsForGroupRow,
  contrastEditorPropsForSource,
  renderingForSource,
} from "@/components/shared/channel/ChannelContrastEditor";
import { ChannelRow } from "@/components/shared/channel/ChannelRow";
import { featureTableRowExtras } from "@/components/shared/channel/FeatureTable";
import {
  isImageChannel,
  isMaskChannel,
  isRgbDisplayChannel,
  type MaskVisualization,
} from "@/lib/imaging/channelKind";
import { getGmmPendingIds, subscribeGmmFit } from "@/lib/imaging/gmmScheduler";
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
  | { scope: "group"; groupId: string; rowId: string };

/** Writes a picked color to the document; true when there was one. */
function commitChannelColorTarget(target: ChannelColorTarget | null): boolean {
  if (!target) return false;
  let picked = false;
  const live = useAppStore.getState().channelRendering;
  const doc = useDocumentStore.getState();
  if (target.scope === "source") {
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

function hexForColorTarget(
  target: ChannelColorTarget,
  channelRendering: ChannelRendering | null,
  sourceChannels: Channel[],
  channelGroups: readonly ChannelGroup[],
): string | null {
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

function previewLiveColor(target: ChannelColorTarget, hex: string) {
  const raw = hex.replace(/^#/, "").slice(0, 6);
  if (raw.length < 6) return;
  const r = Number.parseInt(raw.slice(0, 2), 16);
  const g = Number.parseInt(raw.slice(2, 4), 16);
  const b = Number.parseInt(raw.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return;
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
  const targetRef = React.useRef(target);
  targetRef.current = target;

  const sourceChannels = React.useMemo(
    () => flattenImageChannelsInDocumentOrder(images),
    [images],
  );
  const hex = target
    ? hexForColorTarget(target, channelRendering, sourceChannels, channelGroups)
    : null;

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
      onChange={(c) => {
        if (!target) return;
        previewLiveColor(target, c.hex);
      }}
    />
  );
}

export function ChannelEditor(props: {
  /** `visible` fills the color swatch; its eye is the chip it opens from. */
  chip: ImageChannelChip;
  /** See `ChannelRow`'s `look`. */
  look?: "inline" | "compact";
  /** Extra controls at the row's end (e.g. a "⋯" with Reset to auto limits). */
  actions?: React.ReactNode;
  /** Shown in place of the editable name; see `ChannelRow`'s `label`. */
  label?: React.ReactNode;
  /** A color was picked for a group's row (e.g. to lock it). */
  onGroupColorPicked?: (groupId: string, rowId: string) => void;
}) {
  const { chip } = props;
  const nav = useAuthorChannelNav();
  const images = useDocumentStore((s) => s.images);
  const channelGroups = useDocumentStore((s) => s.channelGroups);
  const featureTables = useDocumentStore((s) => s.featureTables);
  const setImages = useDocumentStore((s) => s.setImages);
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
  const [colorTarget, setColorTarget] =
    React.useState<ChannelColorTarget | null>(null);
  const [colorPos, setColorPos] = React.useState<{
    top: number;
    left: number;
  } | null>(null);
  const [histogramLoading, setHistogramLoading] = React.useState(false);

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

  // A boolean, so a document change elsewhere doesn't re-request it.
  const loadable = Boolean(
    sc && isImageChannel(sc) && !isRgbDisplayChannel(sc, sourceChannels),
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
  const visible = chip.visible;
  const color = effectiveDisplayColor(sc, sourceChannels, gc);
  const hex = assignedDisplayHex(sc, sourceChannels, gc, channelRendering);
  const palettePending = palettePendingIds.includes(sc.id);
  const showHistogram = contrastEditable && isImageChannel(sc) && !rgbDisplay;
  const colorTargetForRow: ChannelColorTarget =
    gc && chip.groupId
      ? { scope: "group", groupId: chip.groupId, rowId: gc.id }
      : { scope: "source", sourceId: sc.id };

  const rename = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed || trimmed === sc.name) return;
    setImages(patchSourceChannelOnImages(images, sc.id, { name: trimmed }));
  };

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

  const openColor = (el: HTMLButtonElement) => {
    commitColor(colorTarget);
    setColorTarget(colorTargetForRow);
    setColorPos(colorPickerAnchorPosition(el.getBoundingClientRect()));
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
        visible={visible}
        fitting={gmmPendingIds.includes(sc.id)}
        look={props.look}
        label={props.label}
        trailing={props.actions}
        name={{
          name: sc.name,
          meta: `Index ${sc.index}`,
          onBlur: rename,
        }}
        contrast={contrast}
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
                colorTitle: `Change color of ${sc.name}`,
                onColorClick: (e: React.MouseEvent<HTMLButtonElement>) => {
                  e.stopPropagation();
                  openColor(e.currentTarget);
                },
              }
            : {})}
      />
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
