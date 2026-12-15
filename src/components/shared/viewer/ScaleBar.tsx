import { type MutableRefObject, useLayoutEffect, useState } from "react";
import styles from "./ScaleBar.module.css";

// The bar is at least this share of the viewer's width, rounded up to the
// next length below, so it grows as you zoom in until the label steps down.
const MIN_WIDTH_SHARE = 0.05;

const LENGTHS = (
  [
    ["nm", 1e-3],
    ["µm", 1],
    ["mm", 1e3],
  ] as const
).flatMap(([unit, um]) =>
  [1, 2, 3, 4, 5, 10, 20, 25, 50, 100, 200, 250, 500].map((n) => ({
    um: n * um,
    label: `${n} ${unit}`,
  })),
);

/** World units are µm, so the zoom alone gives screen pixels per µm. */
export function ScaleBar(props: {
  zoom: number;
  viewerWidth: number;
  /** Set while mounted; call with the live zoom on every camera frame. */
  zoomRef: MutableRefObject<((zoom: number) => void) | null>;
}) {
  const { viewerWidth, zoomRef } = props;
  const [zoom, setZoom] = useState(props.zoom);

  useLayoutEffect(() => setZoom(props.zoom), [props.zoom]);

  useLayoutEffect(() => {
    zoomRef.current = setZoom;
    return () => {
      zoomRef.current = null;
    };
  }, [zoomRef]);

  const pxPerUm = 2 ** zoom;
  const minUm = (viewerWidth * MIN_WIDTH_SHARE) / pxPerUm;
  const { um, label } =
    LENGTHS.find((l) => l.um > minUm) ?? LENGTHS[LENGTHS.length - 1];

  return (
    <div className={styles.scaleBar}>
      <span className={styles.label}>{label}</span>
      <div className={styles.bar} style={{ width: um * pxPerUm }} />
    </div>
  );
}
