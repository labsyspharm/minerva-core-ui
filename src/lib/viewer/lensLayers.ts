import type { Deck, Layer, LayerExtension, LayerManager } from "@deck.gl/core";
import { SolidPolygonLayer } from "@deck.gl/layers";
import { Matrix4 } from "@math.gl/core";
import { makeCircle } from "@/lib/shapes/brushStroke";

/**
 * Waypoint lens: a circle that stays put on screen and shows another channel
 * group inside it. The lens group's image layers draw over the base, clipped
 * by a mask polygon. At full opacity a dark disc goes under them so
 * semi-transparent images do not let the base group show through. The ring
 * and its caps (opacity, resize, magnification) are DOM: see LensRing.
 */

/** Every lens layer id starts with this, so a draw can leave the lens out. */
export const LENS_LAYER_ID_PREFIX = "lens:";
const LENS_MASK_LAYER_ID = `${LENS_LAYER_ID_PREFIX}mask`;

/** Enough segments that the edge reads as a circle at the largest lens (600px). */
const CIRCLE_SEGMENTS = 128;

type XY = [number, number];

/** Deck keeps its layer manager protected; the lens needs it to act in-frame. */
const layerManagerOf = (deck: Deck) =>
  (deck as unknown as { layerManager: LayerManager | null }).layerManager;

/** True for a lens layer or any sublayer it generated. */
function isLensLayer(layer: Layer): boolean {
  const root = (layer as Layer & { root?: Layer }).root ?? layer;
  return root.id.startsWith(LENS_LAYER_ID_PREFIX);
}

/**
 * Draw one frame now without the lens, for a canvas read (waypoint
 * thumbnails). Layer changes through `setProps` wait for the next frame, but
 * `_drawLayers` takes a layer list; @deck.gl/react calls it the same way.
 * Call `deck.redraw(reason)` afterwards to put the lens back.
 */
export function drawDeckWithoutLens(deck: Deck): void {
  const layers = layerManagerOf(deck)?.getLayers();
  if (!layers) return;
  deck._drawLayers("thumbnail-without-lens", {
    layers: layers.filter((layer) => !isLensLayer(layer)),
  });
}

/**
 * Apply a new layer list to Deck now, without a React render. The lens clip
 * circle is in world coordinates, so it must change with the camera: queued
 * layers wait for Deck's next frame, but @deck.gl/react can draw before that
 * (from its own effect) with the new camera, so they are applied at once.
 * @deck.gl/react re-sends its own list on the next render.
 */
export function setDeckLayersNow(deck: Deck, layers: unknown[]): void {
  const manager = layerManagerOf(deck);
  manager?.setProps({ layers });
  manager?.updateLayers();
}

type TileBox = { left: number; top: number; right: number; bottom: number };
type TilesetLayer = Layer & {
  state: {
    tileset?: {
      selectedTiles?: { isLoaded: boolean; bbox: TileBox | object }[] | null;
    };
  };
};

/**
 * Whether any tile the lens shows is still loading. The lens group's tile
 * layers fetch for the whole view, so only tiles under the circle count: the
 * circle's box is taken into each tile layer's own coordinates (its image
 * placement and any magnification) and checked against its selected tiles.
 */
export function lensTilesLoading(deck: Deck): boolean {
  const layers = layerManagerOf(deck)?.getLayers() ?? [];
  const circle = (
    layers.find((layer) => layer.id === LENS_MASK_LAYER_ID)?.props.data as
      | { polygon: XY[] }[]
      | undefined
  )?.[0]?.polygon;
  if (!circle) return false;
  const xs = circle.map((p) => p[0]);
  const ys = circle.map((p) => p[1]);
  const corners: XY[] = [
    [Math.min(...xs), Math.min(...ys)],
    [Math.max(...xs), Math.min(...ys)],
    [Math.min(...xs), Math.max(...ys)],
    [Math.max(...xs), Math.max(...ys)],
  ];
  return layers.some((layer) => {
    const tiles = (layer as TilesetLayer).state?.tileset?.selectedTiles;
    if (!tiles || !layer.props.visible || !isLensLayer(layer)) return false;
    const own = layer.props.modelMatrix as number[] | null | undefined;
    const toLayer = own ? new Matrix4(own).invert() : null;
    const local = corners.map((c) =>
      toLayer ? toLayer.transformAsPoint([c[0], c[1], 0]) : c,
    );
    const lx = local.map((p) => p[0]);
    const ly = local.map((p) => p[1]);
    const [x0, x1, y0, y1] = [
      Math.min(...lx),
      Math.max(...lx),
      Math.min(...ly),
      Math.max(...ly),
    ];
    return tiles.some((tile) => {
      if (tile.isLoaded || !("left" in tile.bbox)) return false;
      const b = tile.bbox;
      return b.left < x1 && b.right > x0 && b.top < y1 && b.bottom > y0;
    });
  });
}

/**
 * Clip the lens group's image layers to the lens circle. They stay mounted
 * while hidden so their tiles keep loading and the lens shows at once.
 * Magnification scales them about the world point under the lens centre, on
 * top of each layer's own placement; Viv reads the scale and fetches finer tiles.
 */
export function clipLensImageLayers(
  layers: Layer[],
  maskExtension: LayerExtension,
  visible: boolean,
  magnify?: { centre: XY; factor: number },
): Layer[] {
  const zoom =
    magnify && magnify.factor !== 1
      ? new Matrix4()
          .translate([magnify.centre[0], magnify.centre[1], 0])
          .scale([magnify.factor, magnify.factor, 1])
          .translate([-magnify.centre[0], -magnify.centre[1], 0])
      : null;
  return layers.map((layer) => {
    const own = layer.props.modelMatrix as Matrix4 | null | undefined;
    return layer.clone({
      // Keep Viv's own extensions (its colour palette) and add the mask.
      extensions: [...(layer.props.extensions ?? []), maskExtension],
      maskId: LENS_MASK_LAYER_ID,
      visible,
      ...(zoom
        ? { modelMatrix: own ? zoom.clone().multiplyRight(own) : zoom }
        : {}),
    } as Parameters<typeof layer.clone>[0]);
  });
}

/**
 * The circle in world coordinates. A mask's texture is sized from its
 * layer's bounds, so a pixel-radius scatterplot (zero-area bounds) cannot
 * mask; the radius is converted from screen pixels for the current zoom.
 * Below full opacity the base should show through, so no backing disc.
 */
export function createLensOverlayLayers(opts: {
  center: XY;
  radiusWorld: number;
  backing: boolean;
}): Layer[] {
  const data = [
    {
      polygon: makeCircle(
        opts.center[0],
        opts.center[1],
        opts.radiusWorld,
        CIRCLE_SEGMENTS,
      ),
    },
  ];
  const getPolygon = (d: { polygon: XY[] }) => d.polygon;
  const mask = new SolidPolygonLayer({
    id: LENS_MASK_LAYER_ID,
    operation: "mask",
    data,
    getPolygon,
    pickable: false,
  });
  if (!opts.backing) return [mask];
  return [
    new SolidPolygonLayer({
      id: `${LENS_LAYER_ID_PREFIX}backing`,
      data,
      getPolygon,
      getFillColor: [0, 0, 0, 255],
      pickable: false,
    }),
    mask,
  ];
}
