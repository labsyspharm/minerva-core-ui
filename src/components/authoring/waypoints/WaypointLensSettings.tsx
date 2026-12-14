import * as React from "react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { formatMagnification } from "@/components/shared/viewer/LensRing";
import type {
  Channel,
  ChannelGroup,
  WaypointLens,
} from "@/lib/stores/documentStore";
import {
  LENS_DEFAULT_RADIUS_PX,
  LENS_MAGNIFICATION_MAX,
  LENS_RADIUS_MAX_PX,
  LENS_RADIUS_MIN_PX,
  patchLens,
} from "@/lib/waypoints/lensConfig";
import { ChannelGroupDropdown } from "./ChannelGroupDropdown";
import styles from "./WaypointsList.module.css";

/** A labelled range that saves on release, so a drag is one undo step. */
function LensSlider(props: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  format: (value: number) => string;
  disabled: boolean;
  onSave: (value: number) => void;
}) {
  const id = React.useId();
  const [draft, setDraft] = React.useState<number | null>(null);
  // Save the input's own value: a release can land before the last change renders.
  const save = (event: React.SyntheticEvent<HTMLInputElement>) => {
    const next = event.currentTarget.valueAsNumber;
    setDraft(null);
    if (next !== props.value) props.onSave(next);
  };
  const value = draft ?? props.value;
  return (
    <>
      <label className={styles.lensFieldLabel} htmlFor={id}>
        {props.label}
      </label>
      <span className={styles.lensSliderRow}>
        <input
          id={id}
          type="range"
          className={styles.lensSlider}
          min={Math.min(props.min, props.value)}
          max={Math.max(props.max, props.value)}
          step={props.step}
          value={value}
          disabled={props.disabled}
          onChange={(event) => setDraft(event.target.valueAsNumber)}
          onPointerUp={save}
          onPointerCancel={() => setDraft(null)}
          onKeyUp={save}
          onBlur={save}
        />
        <span className={styles.lensSliderValue}>{props.format(value)}</span>
      </span>
    </>
  );
}

/** Waypoint detail: show another channel group inside a circle on the image. */
export function WaypointLensSettings(props: {
  lens: WaypointLens | undefined;
  /** The waypoint's own group, not offered: unmagnified it shows nothing new. */
  baseGroupId: string | undefined;
  groups: ChannelGroup[];
  sourceChannels: Channel[];
  disabled: boolean;
  onChange: (lens: WaypointLens | undefined) => void;
}) {
  const { lens, baseGroupId, groups, sourceChannels, disabled, onChange } =
    props;
  const groupFieldId = React.useId();
  // Keep the lens's group listed even if it became the waypoint's own.
  const choices = groups.filter(
    (group) => group.id !== baseGroupId || group.id === lens?.groupId,
  );

  return (
    <section
      className={`${minervaTheme.surface} ${styles.detailTitleFieldWrap}`}
      aria-label="Lens"
    >
      <label className={styles.lensHeader}>
        <span className={styles.detailTitleLabel}>Lens</span>
        <input
          type="checkbox"
          aria-label="Show a lens on this waypoint"
          checked={lens != null}
          disabled={disabled || (lens == null && choices.length === 0)}
          onChange={() =>
            onChange(
              lens
                ? undefined
                : { groupId: choices[0].id, radius: LENS_DEFAULT_RADIUS_PX },
            )
          }
        />
      </label>
      {lens ? (
        <>
          <label className={styles.lensFieldLabel} htmlFor={groupFieldId}>
            Group in the lens
          </label>
          <ChannelGroupDropdown
            id={groupFieldId}
            groups={choices}
            sourceChannels={sourceChannels}
            selectedId={lens.groupId}
            onSelect={(groupId) => onChange(patchLens(lens, { groupId }))}
            disabled={disabled}
            ariaLabel="Lens channel group"
          />
          <LensSlider
            label="Size"
            min={LENS_RADIUS_MIN_PX}
            max={LENS_RADIUS_MAX_PX}
            step={1}
            value={lens.radius}
            format={(radius) => `${radius} px`}
            disabled={disabled}
            onSave={(radius) => onChange(patchLens(lens, { radius }))}
          />
          <LensSlider
            label="Magnification"
            min={1}
            max={LENS_MAGNIFICATION_MAX}
            step={0.01}
            value={lens.magnification ?? 1}
            format={formatMagnification}
            disabled={disabled}
            onSave={(magnification) =>
              onChange(patchLens(lens, { magnification }))
            }
          />
        </>
      ) : null}
      {choices.length === 0 ? (
        <p className={styles.lensHint}>Needs two channel groups.</p>
      ) : null}
    </section>
  );
}
