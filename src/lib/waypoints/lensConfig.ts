import type { WaypointLens } from "@/lib/stores/documentSchema";

// Waypoint lens rules shared by the story format, the editor and the ring.
// Minerva Story 1.x started at 100px and resized 60–600.

/** Minerva 1.x's starting and documented `"Rad": 100`. */
export const LENS_DEFAULT_RADIUS_PX = 100;
/** Smallest radius at which the ring's caps clear each other. */
export const LENS_RADIUS_MIN_PX = 65;
export const LENS_RADIUS_MAX_PX = 600;
export const LENS_MAGNIFICATION_MAX = 20;

/**
 * A lens with changes applied, in the form stories keep it: whole pixels, and
 * magnification to hundredths, left out at 1×. Undefined fields change nothing.
 */
export function patchLens(
  lens: WaypointLens,
  patch: Partial<WaypointLens>,
): WaypointLens {
  const {
    groupId = lens.groupId,
    radius = lens.radius,
    magnification = lens.magnification ?? 1,
  } = patch;
  const times = Math.round(magnification * 100) / 100;
  return {
    groupId,
    radius: Math.round(radius),
    ...(times > 1 ? { magnification: times } : {}),
  };
}

/**
 * A lens from Minerva 1.x's `"Lensing": {"Group": <name>, "Rad": <px>}`.
 * `toGroupId` resolves the group name; without it the name stays as written.
 */
export function lensFromMinerva(
  lensing: unknown,
  toGroupId: (group: string) => string = (group) => group,
): WaypointLens | undefined {
  if (lensing === null || typeof lensing !== "object") return undefined;
  const { Group, Rad } = lensing as { Group?: unknown; Rad?: unknown };
  if (typeof Group !== "string" || Group === "") return undefined;
  const radius = Number(Rad);
  return {
    groupId: toGroupId(Group),
    radius:
      Number.isFinite(radius) && radius > 0
        ? Math.round(radius)
        : LENS_DEFAULT_RADIUS_PX,
  };
}
