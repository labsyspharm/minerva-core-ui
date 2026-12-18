import { z } from "zod";
import { DEFAULT_DENSITY } from "@/lib/volume/view3d";
import {
  normalizeFeatureTableSource,
  normalizeWaypointRecord,
  preprocessJsonExportRoot,
} from "./wirePreprocess";

/* -------------------- shared primitives -------------------- */

export const IdSchema = z.string().uuid();

export const PointSchema = z.object({
  x: z.number(),
  y: z.number(),
});

export const ViewportSchema = z.object({
  upperLeft: PointSchema,
  lowerRight: PointSchema,
});

export const ColorSchema = z.object({
  r: z.number().int().min(0).max(255),
  g: z.number().int().min(0).max(255),
  b: z.number().int().min(0).max(255),
});

/* -------------------- shapes -------------------- */

const BaseShapeSchema = z.object({
  id: IdSchema,
});

export const PointShapeSchema = BaseShapeSchema.extend({
  type: z.literal("point"),
  point: PointSchema,
});

export const ArrowShapeSchema = BaseShapeSchema.extend({
  type: z.literal("arrow"),
  point: PointSchema,
  angle: z.coerce.number(),
  label: z.string().default(""),
});

export const PolygonShapeSchema = BaseShapeSchema.extend({
  type: z.literal("polygon"),
  points: z.array(PointSchema).min(3),
});

export const PolylineShapeSchema = BaseShapeSchema.extend({
  type: z.literal("polyline"),
  points: z.array(PointSchema).min(2),
});

export const TextShapeSchema = BaseShapeSchema.extend({
  type: z.literal("text"),
  point: PointSchema,
  content: z.string(),
});

export const ShapeSchema = z.discriminatedUnion("type", [
  PointShapeSchema,
  ArrowShapeSchema,
  PolygonShapeSchema,
  PolylineShapeSchema,
  TextShapeSchema,
]);

/* -------------------- images / channels / channel groups -------------------- */

export const SourceDistributionSchema = z.object({
  id: IdSchema,
  YValues: z.array(z.number()),
  XScale: z.string(),
  YScale: z.string(),
  LowerRange: z.number(),
  UpperRange: z.number(),
});

/**
 * Per-source-channel auto-fitted contrast limits (`psudo.channel_gmm_f32` on the
 * coarse pyramid plane; sample percentiles if GMM fails). Cached on the
 * source channel so newly created channel-group rows can pull a sensible
 * default without re-fitting. Field name keeps compatibility with persisted docs.
 */
export const GmmContrastLimitsSchema = z.object({
  lower: z.number(),
  upper: z.number(),
});

/** `channel` = intensity (pseudocolor); `mask` = labels / segmentation. */
export const ImageChannelKindSchema = z.preprocess(
  (v) => (v === "field" ? "channel" : v),
  z.enum(["channel", "mask"]),
);

/** Mask display. Legacy `"outline"` / `"randomColors"` strings are coerced here. */
export const MaskVisualizationSchema = z.preprocess(
  (v) => {
    if (v === "outline") return { style: "outline", color: "white" };
    if (v === "randomColors") return { style: "full", color: "random" };
    return v;
  },
  z.object({
    style: z.enum(["outline", "full"]),
    color: z.enum(["white", "random"]),
    /** 24-bit; XOR'd into the GPU label hash when `color` is `random`. */
    colorSeed: z.number().int().nonnegative().optional(),
    /** Overlay alpha multiplier (`0…1`); omitted in older docs → `1`. */
    opacity: z.number().min(0).max(1).default(1),
  }),
);

/** One logical channel under an image (persisted). `id` is stable across the document. */
export const ImageChannelSchema = z.object({
  id: IdSchema,
  index: z.number().int().min(0),
  name: z.string(),
  kind: ImageChannelKindSchema.optional(),
  samples: z.number().int().optional(),
  sourceDataTypeId: z.string().optional(),
  sourceDistribution: SourceDistributionSchema.optional(),
  gmmContrastLimits: GmmContrastLimitsSchema.optional(),
  /** Min/max of finite coarsest-plane samples. Float contrast uses this domain. */
  floatRange: z
    .object({
      min: z.number(),
      max: z.number(),
    })
    .optional(),
  /** Pseudocolor / mask display (napari-style layer list; persisted on source). */
  color: ColorSchema.optional(),
  lowerLimit: z.number().optional(),
  upperLimit: z.number().optional(),
  maskVisualization: MaskVisualizationSchema.optional(),
});

/**
 * How to reopen pixel data after refresh. Live handles are in Dexie `handles` (same DB as stories);
 * only `handleKey` is stored in `DocumentData` JSON.
 */
export const ImageSourceJpegSchema = z.object({
  kind: z.literal("jpeg"),
  url: z.string().min(1),
});

export const ImageSourceUrlSchema = z.object({
  kind: z.literal("url"),
  url: z.string().min(1),
});

export const ImageSourceLocalSchema = z.object({
  kind: z.literal("local"),
  handleKey: z.string().min(1),
});

export const ImageSourceDicomWebSchema = z.object({
  kind: z.literal("dicomWeb"),
  series: z.string(),
  modality: z.string(),
  /**
   * Drawn at the series' PixelSpacing. Without it the image is drawn at 1 µm
   * per pixel, as every DICOM image was before, so older stories keep their
   * shapes and waypoints in place.
   */
  calibrated: z.boolean().optional(),
});

/** How a 3D volume is drawn: volume rendering, maximum projection, surface. */
export const RenderModeSchema = z.enum(["dvr", "mip", "iso"]);

/**
 * Gaussian splats trained from the volume for one channel group in one render
 * mode (written by story export). With `channelId`, the entry holds that one
 * channel, trained in white and tinted with the live channel colour, so the
 * look is the set of its channels' entries; without, the look is this one
 * entry: the whole group in its colours. `url` is relative to `document.json`
 * or absolute.
 */
export const VolumeSplatsSchema = z.object({
  groupId: IdSchema,
  channelId: IdSchema.optional(),
  /** Render mode the splats reproduce. */
  renderMode: RenderModeSchema,
  /** Density the volume rendering used (it changes the look in "dvr"). */
  density: z.number().positive().optional(),
  url: z.string().min(1),
  count: z.number().int().positive(),
  /** Held-out PSNR (dB) of the splats against the volume render. */
  psnr: z.number().optional(),
});

/** 3D volume rendered by kiln-render (WebGPU); never read by the 2D viewer. */
export const ImageSourceVolumeSchema = z.object({
  kind: z.literal("volume"),
  /** http(s) URL, or a path relative to `document.json`. */
  url: z.string().min(1),
  /**
   * Authoring only: a local file (handle in Dexie `handles`), read instead of
   * `url`. Story export copies it beside document.json as `url` and drops this.
   */
  handleKey: z.string().min(1).optional(),
  format: z.literal("ims"),
  splats: z.array(VolumeSplatsSchema).optional(),
});

export const ImageSourceSchema = z.discriminatedUnion("kind", [
  ImageSourceJpegSchema,
  ImageSourceUrlSchema,
  ImageSourceLocalSchema,
  ImageSourceDicomWebSchema,
  ImageSourceVolumeSchema,
]);

export const ImageSchema = z.object({
  id: IdSchema,
  sizeX: z.number().int().positive(),
  sizeY: z.number().int().positive(),
  sizeC: z.number().int().nonnegative(),
  omero: z
    .object({
      omeroServerName: z.string(),
      imageIdentifier: z.number().int(),
    })
    .optional(),
  omeXmlHash: z.string(),
  /** The file's name; matching (e.g. OME ROI import) and exports use it. */
  basename: z.string(),
  /** A name the author gave the image; shown instead of the file's. */
  label: z.string().optional(),
  /** Import intent: intensity stack vs segmentation labels (persisted for Images tab). */
  contentRole: z.enum(["intensity", "segmentation"]).optional(),
  /**
   * Import override for 3-channel RGB sources: true = one color RGB unit,
   * false = independent IF channels. Undefined → runtime heuristics.
   */
  rgbDisplay: z.boolean().optional(),
  /** Planar RGB's name as one unit; its planes keep their R/G/B names. */
  rgbName: z.string().optional(),
  /** Degrees clockwise around the pixel center. Omitted input parses as 0. */
  rotationDegrees: z.number().default(0),
  /** Omitted input parses as false. */
  flipHorizontal: z.boolean().default(false),
  /** Omitted input parses as false. */
  flipVertical: z.boolean().default(false),
  /** µm, applied in world space after rotation. Omitted input parses as 0. */
  translateX: z.number().default(0),
  /** µm, applied in world space after rotation. Omitted input parses as 0. */
  translateY: z.number().default(0),
  /** Resize around the image center. 1 keeps the file's physical size. */
  displayScale: z.number().positive().default(1),
  /** Whole-image alpha (`0…1`). Omitted input parses as 1. */
  opacity: z.number().min(0).max(1).default(1),
  /** Hidden by its eye (opacity 0): the opacity it shows at again. */
  shownOpacity: z.number().min(0).max(1).optional(),
  /** µm per pixel on both axes. Omitted uses the file's PhysicalSize. */
  umPerPixel: z.number().positive().optional(),
  channels: z.array(ImageChannelSchema),
  source: ImageSourceSchema.optional(),
});

/** Row under a channel group: `channelId` is {@link ImageChannelSchema}`id`; `id` is the UI / range-slider row id. */
export const ChannelGroupChannelSchema = z.object({
  id: IdSchema,
  channelId: IdSchema,
  color: ColorSchema,
  lowerLimit: z.number(),
  upperLimit: z.number(),
  /** When {@link ImageChannelSchema.kind} is `mask`, fill + color mode. */
  maskVisualization: MaskVisualizationSchema.optional(),
  /** Just added, its black `color` waits for an optimized one. */
  awaitingColor: z.boolean().optional(),
});

export const ChannelGroupSchema = z.object({
  id: IdSchema,
  name: z.string(),
  expanded: z.boolean().optional(),
  channels: z.array(ChannelGroupChannelSchema),
});

/* -------------------- feature tables -------------------- */

/** Pixel / CSV classID after import. Integer in `1…0xFFFFFFFF`; 0 is unrepresentable. */
const ClassIdSchema = z.number().int().positive().max(0xffff_ffff);

/**
 * Where the Parquet file lives. `local` is a Dexie blob under `handleKey`;
 * `url` is relative to `document.json` in an exported story.
 */
const FeatureTableSourceSchema = z.preprocess(
  normalizeFeatureTableSource,
  z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("local"), handleKey: z.string().min(1) }),
    z.object({ kind: z.literal("url"), url: z.string().min(1) }),
  ]),
);

/**
 * Sidecar name table for one mask plane (`sourceChannelId` = ImageChannel.id).
 * Name rows live in DuckDB, not in this JSON object.
 */
const FeatureTableSchema = z.object({
  id: IdSchema,
  sourceChannelId: IdSchema,
  source: FeatureTableSourceSchema,
  maxClassId: ClassIdSchema,
  nameColors: z.array(
    z.object({
      name: z.string(),
      color: ColorSchema,
    }),
  ),
  /** SHA-256 of the bytes stored at attach. Older stories hashed the CSV. */
  digest: z.string().min(1),
});

export const ClassVisibilitySchema = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("all") }),
  z.object({ mode: z.literal("hide"), names: z.array(z.string()) }),
  z.object({ mode: z.literal("show"), names: z.array(z.string()) }),
]);

/**
 * One mask's classes on one waypoint. `channelId` is the mask's
 * ImageChannel.id; `colors` override the table's `nameColors` by name.
 */
const ClassViewSchema = z.object({
  channelId: IdSchema,
  visibility: ClassVisibilitySchema,
  colors: z
    .array(z.object({ name: z.string(), color: ColorSchema }))
    .default([]),
});

const Vec3Schema = z.tuple([z.number(), z.number(), z.number()]);

/** See {@link View3dSchema}. Spelled out: zod infers open tuples here. */
export type View3d = {
  camera: [number, number, number, number, number, number];
  clipMin: [number, number, number];
  clipMax: [number, number, number];
  renderMode: "dvr" | "mip" | "iso";
  density: number;
  depthCue: number;
};

/**
 * Camera and render settings of a waypoint on a 3D volume. `camera` is the
 * orbit [rotX, rotY, distance, targetX, targetY, targetZ] in the renderer's
 * normalized volume space; clip bounds are fractions of each axis.
 */
export const View3dSchema = z.object({
  camera: z.tuple([
    z.number(),
    z.number(),
    z.number(),
    z.number(),
    z.number(),
    z.number(),
  ]),
  // Stories saved by early 3D builds stored only the camera.
  clipMin: Vec3Schema.default([0, 0, 0]),
  clipMax: Vec3Schema.default([1, 1, 1]),
  renderMode: RenderModeSchema.default("dvr"),
  density: z.number().positive().default(DEFAULT_DENSITY),
  /** Depth fade, 0 (off) to 1: colour dims with distance from the camera. */
  depthCue: z.number().min(0).max(1).default(0),
}) as unknown as z.ZodType<View3d>;

const waypointObjectZ = z.object({
  id: IdSchema,
  groupId: IdSchema.optional(),
  thumbnail: z.string(),
  title: z.string(),
  name: z.string().optional(),
  content: z.string(),
  viewport: ViewportSchema,
  shapeIds: z.array(IdSchema),
  /** No entry for a mask means every class in the table palette. */
  classViews: z.array(ClassViewSchema).default([]),
  /** Set when the waypoint was saved on a 3D volume. */
  view3d: View3dSchema.optional(),
});

export const WaypointSchema = z.preprocess((raw) => {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return raw;
  }
  return normalizeWaypointRecord(raw as Record<string, unknown>);
}, waypointObjectZ);

/** Optional string or string[] → normalized string[] (import-friendly). */
const optionalStringListSchema = z.preprocess((val) => {
  if (val === undefined || val === null) return undefined;
  if (Array.isArray(val)) {
    return val.map((x) => String(x)).filter((s) => s.length > 0);
  }
  if (typeof val === "string" && val.trim()) return [val.trim()];
  return undefined;
}, z.array(z.string()).optional());

const documentMetadataObjectSchema = z.object({
  /**
   * Stable UUID for this story (matches the IndexedDB row id and `activeStoryId` in the app).
   */
  id: IdSchema.optional(),
  /** Display title for the story document. */
  title: z.string().optional(),
  /** ISO-8601 when the story was first created. */
  createdAt: z.string().optional(),
  /** ISO-8601 when the story was last saved / modified. */
  modifiedAt: z.string().optional(),
  author: z.string().optional(),
  /** Publication identifier (e.g. DOI string without requiring a URL). */
  doi: z.string().optional(),
  publicationUrl: z.string().optional(),
  /** Human-readable citation line(s). */
  citation: z.string().optional(),
  /** SPDX id (e.g. CC-BY-4.0) or short license label. */
  license: z.string().optional(),
  institution: z.string().optional(),
  /** Freeform contact line (name, role, etc.). */
  contact: z.string().optional(),
  contactEmail: z.string().optional(),
  specimenId: z.string().optional(),
  accession: z.string().optional(),
  keywords: optionalStringListSchema,
  modalities: optionalStringListSchema,
  /** Tooling / export format tag (distinct from story.json `version`). */
  minervaVersion: z.string().optional(),
  /** URI or prose describing primary image origin when not elsewhere in the doc. */
  imageSource: z.string().optional(),
  /** Markdown or plain overflow for dataset notes. */
  notes: z.string().optional(),
});

/**
 * Story document metadata: identity, title, and lifecycle timestamps live here (single source of truth).
 * Legacy `created` / `modified` are normalized to `createdAt` / `modifiedAt` on parse.
 */
export const DocumentMetadataSchema = z.preprocess((raw) => {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return raw;
  }
  const r = { ...(raw as Record<string, unknown>) };
  if (r.createdAt == null && typeof r.created === "string") {
    r.createdAt = r.created;
  }
  if (r.modifiedAt == null && typeof r.modified === "string") {
    r.modifiedAt = r.modified;
  }
  return r;
}, documentMetadataObjectSchema);

export const DocumentDataSchema = z.preprocess(
  (raw) => {
    if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
      return raw;
    }
    const r = raw as Record<string, unknown>;
    if ("groups" in r && !("channelGroups" in r)) {
      const { groups, ...rest } = r;
      return { ...rest, channelGroups: groups };
    }
    return r;
  },
  z.object({
    metadata: DocumentMetadataSchema.default({}),
    waypoints: z.array(WaypointSchema),
    shapes: z.array(ShapeSchema),
    channelGroups: z.array(ChannelGroupSchema),
    images: z.array(ImageSchema),
    featureTables: z.array(FeatureTableSchema).default([]),
  }),
);

/* -------------------- types -------------------- */

export type Id = z.infer<typeof IdSchema>;
export type Point = z.infer<typeof PointSchema>;
export type Viewport = z.infer<typeof ViewportSchema>;
export type Color = z.infer<typeof ColorSchema>;

export type PointShape = z.infer<typeof PointShapeSchema>;
export type ArrowShape = z.infer<typeof ArrowShapeSchema>;
export type PolygonShape = z.infer<typeof PolygonShapeSchema>;
export type PolylineShape = z.infer<typeof PolylineShapeSchema>;
export type TextShape = z.infer<typeof TextShapeSchema>;
export type Shape = z.infer<typeof ShapeSchema>;

export type Image = z.infer<typeof ImageSchema>;
export type ImageSource = z.infer<typeof ImageSourceSchema>;
export type VolumeSplats = z.infer<typeof VolumeSplatsSchema>;
export type ImageSourceVolume = z.infer<typeof ImageSourceVolumeSchema>;
/** Resolved placement. Pose fields are always set. `umPerPixel` is omitted to use the file. */
export type ImageOrientation = {
  rotationDegrees: number;
  flipHorizontal: boolean;
  flipVertical: boolean;
  translateX: number;
  translateY: number;
  displayScale: number;
  /** µm per pixel on both axes. Absent uses the file's PhysicalSize. */
  umPerPixel?: number;
};
export type ImageChannel = z.infer<typeof ImageChannelSchema>;
export type ImageChannelKind = z.infer<typeof ImageChannelKindSchema>;
export type MaskVisualization = z.infer<typeof MaskVisualizationSchema>;
export type GmmContrastLimits = z.infer<typeof GmmContrastLimitsSchema>;

/**
 * Flattened view of a nested channel plus parent `imageId` (for Viv / ItemRegistry).
 * Build lists with `flattenImageChannelsInDocumentOrder` in `storeUtils.ts`.
 */
export type Channel = ImageChannel & {
  imageId: string;
  /** Copied from parent {@link Image.rgbDisplay} when flattened. */
  rgbDisplay?: boolean;
};

export type ChannelGroupChannel = z.infer<typeof ChannelGroupChannelSchema>;
export type ChannelGroup = z.infer<typeof ChannelGroupSchema>;
export type Waypoint = z.infer<typeof WaypointSchema>;
export type ClassView = z.infer<typeof ClassViewSchema>;
export type SourceDistributionData = z.infer<typeof SourceDistributionSchema>;
export type FeatureTable = z.infer<typeof FeatureTableSchema>;

export type DocumentMetadata = z.infer<typeof DocumentMetadataSchema>;
export type DocumentData = z.infer<typeof DocumentDataSchema>;

/** Aliases that disambiguate from viewer-side types with the same name. */
export type StoryShape = Shape;
export type StoryWaypoint = Waypoint;

/* -------------------- story.json root (version + waypoints + shapes) -------------------- */

const jsonExportCoreSchema = z.object({
  version: z.union([z.literal("1"), z.literal("2")]),
  waypoints: z.array(WaypointSchema),
  shapes: z.array(ShapeSchema),
});

export type JsonExport = z.infer<typeof jsonExportCoreSchema>;

export const JsonExportSchema = z.preprocess((raw) => {
  const expanded = preprocessJsonExportRoot(raw);
  if (
    expanded === null ||
    typeof expanded !== "object" ||
    Array.isArray(expanded)
  ) {
    return expanded;
  }
  const e = expanded as Record<string, unknown>;
  return {
    version: e.version,
    waypoints: e.waypoints,
    shapes: e.shapes,
  };
}, jsonExportCoreSchema);

export function parseJsonExport(data: unknown): JsonExport {
  return JsonExportSchema.parse(data);
}

/** Build validated {@link JsonExport} for `story.json`. */
export function buildJsonExport(
  waypointRows: StoryWaypoint[],
  shapeList: StoryShape[],
): JsonExport {
  return JsonExportSchema.parse({
    version: "2",
    waypoints: waypointRows.map((w) => ({
      ...w,
      shapeIds: [...w.shapeIds],
    })),
    shapes: [...shapeList],
  });
}
