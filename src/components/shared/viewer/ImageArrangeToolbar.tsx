import { useId } from "react";
import { cx } from "@/components/shared/cx";
import ReflectHorizontalIcon from "@/components/shared/icons/reflect-horizontal.svg?react";
import ReflectVerticalIcon from "@/components/shared/icons/reflect-vertical.svg?react";
import Rotate90CcwIcon from "@/components/shared/icons/rotate-90-ccw.svg?react";
import Rotate90CwIcon from "@/components/shared/icons/rotate-90-cw.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { NumberField } from "@/components/shared/NumberField";
import {
  PanelActionButton,
  PanelIconButton,
} from "@/components/shared/panel/PanelButtons";
import {
  effectiveOrientation,
  flipOnScreen,
  isIdentityOrientation,
  withOrientation,
} from "@/lib/imaging/imageOrientation";
import { WORLD_MICRON } from "@/lib/imaging/worldFrame";
import type { ImageOrientation } from "@/lib/stores/documentSchema";
import { useDocumentStore } from "@/lib/stores/documentStore";
import { setImageOrientation } from "@/lib/stores/storeUtils";
import styles from "./ImageArrangeToolbar.module.css";

function formatNumber(n: number): string {
  const rounded = Math.round(n * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/** Enough digits to tell 0.325 from 0.274, without float32 noise. */
function formatPixelScale(n: number): string {
  return String(Math.round(n * 1e6) / 1e6);
}

/** A labelled NumberField: its prefix, the number, its unit. */
function Field(props: {
  label: string;
  prefix?: string;
  unit: string;
  /** Live: the image's, or a canvas drag's. */
  value: string;
  wide?: boolean;
  onCommit: (n: number) => void;
}) {
  const { label, prefix, unit, wide } = props;
  const id = useId();
  return (
    <label className={styles.field} title={label} htmlFor={id}>
      {prefix ? <span className={styles.prefix}>{prefix}</span> : null}
      <NumberField
        id={id}
        className={cx(styles.input, wide && styles.inputWide)}
        value={props.value}
        aria-label={label}
        onCommit={props.onCommit}
      />
      <span aria-hidden>{unit}</span>
    </label>
  );
}

/** Docked above the canvas while an image is being arranged. */
export function ImageArrangeToolbar(props: {
  imageId: string;
  /** Live placement, including an in-flight canvas drag. */
  orientation: ImageOrientation;
  /** File PhysicalSize, shown until the image stores an override. */
  fileUmPerPixel: number;
}) {
  const { imageId, orientation: o, fileUmPerPixel } = props;

  const commit = (patch: Partial<ImageOrientation>) => {
    const doc = useDocumentStore.getState();
    doc.setImages(
      setImageOrientation(doc.images, imageId, withOrientation(o, patch)),
    );
  };

  return (
    <div
      className={cx(minervaTheme.surface, styles.toolbar)}
      role="toolbar"
      aria-label="Arrange image"
    >
      <div className={styles.group}>
        <PanelIconButton
          title="Rotate left 90°"
          onClick={() => commit({ rotationDegrees: o.rotationDegrees - 90 })}
        >
          <Rotate90CcwIcon aria-hidden />
        </PanelIconButton>
        <PanelIconButton
          title="Rotate right 90°"
          onClick={() => commit({ rotationDegrees: o.rotationDegrees + 90 })}
        >
          <Rotate90CwIcon aria-hidden />
        </PanelIconButton>
        <Field
          label="Rotation"
          unit="°"
          value={formatNumber(o.rotationDegrees)}
          onCommit={(deg) => commit({ rotationDegrees: deg })}
        />
      </div>
      <div className={styles.group}>
        <PanelIconButton
          title="Flip horizontal"
          onClick={() => commit(flipOnScreen(o, "horizontal"))}
        >
          <ReflectHorizontalIcon aria-hidden />
        </PanelIconButton>
        <PanelIconButton
          title="Flip vertical"
          onClick={() => commit(flipOnScreen(o, "vertical"))}
        >
          <ReflectVerticalIcon aria-hidden />
        </PanelIconButton>
      </div>
      <div className={styles.group}>
        <Field
          label="Microns per pixel"
          prefix="Scale"
          unit={`${WORLD_MICRON}/px`}
          wide
          value={formatPixelScale(o.umPerPixel ?? fileUmPerPixel)}
          onCommit={(um) => {
            if (um > 0) commit({ umPerPixel: um });
          }}
        />
        <Field
          label="Horizontal shift"
          prefix="X"
          unit={WORLD_MICRON}
          value={formatNumber(o.translateX)}
          onCommit={(x) => commit({ translateX: x })}
        />
        <Field
          label="Vertical shift"
          prefix="Y"
          unit={WORLD_MICRON}
          value={formatNumber(o.translateY)}
          onCommit={(y) => commit({ translateY: y })}
        />
      </div>
      <div className={styles.group}>
        <PanelActionButton
          disabled={isIdentityOrientation(o)}
          // Back to the file's pixel size, too.
          onClick={() =>
            commit({ ...effectiveOrientation(null), umPerPixel: undefined })
          }
        >
          Reset
        </PanelActionButton>
      </div>
    </div>
  );
}
