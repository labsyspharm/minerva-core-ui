import { ChannelVisibilitySwatch } from "@/components/shared/channel/ChannelVisibilitySwatch";
import { cx } from "@/components/shared/cx";
import { clampImageOpacity } from "@/lib/imaging/imageOpacity";
import { type Image, useDocumentStore } from "@/lib/stores/documentStore";
import styles from "./Split.module.css";

/** Hide the image, or show it again at the opacity it had. One undo step. */
function toggleImage(image: Image, shown: boolean) {
  const doc = useDocumentStore.getState();
  doc.setImages(
    doc.images.map((im) => {
      if (im.id !== image.id) return im;
      return shown
        ? { ...im, opacity: 0, shownOpacity: clampImageOpacity(im.opacity) }
        : { ...im, opacity: im.shownOpacity ?? 1, shownOpacity: undefined };
    }),
  );
}

/**
 * An image's eye, first on its line. A click hides it or shows it again.
 * Its opacity sits under it when under 100% (from a story). Dimmed when
 * none of its channels are on screen.
 */
export function ImageEye(props: {
  image: Image;
  label: string;
  drawn: boolean;
}) {
  const { image, label } = props;
  const pct = Math.round(clampImageOpacity(image.opacity) * 100);
  const shown = pct > 0;
  const note = shown && pct < 100;
  return (
    <span className={cx(styles.eyeCell, note && styles.eyeWithNote)}>
      <ChannelVisibilitySwatch
        visible={shown}
        dim={!props.drawn}
        title={shown ? "Hide image" : "Show image"}
        ariaLabel={`${shown ? "Hide" : "Show"} ${label}`}
        onClick={() => toggleImage(image, shown)}
      />
      {note ? (
        <span className={styles.imageOpacity} title={`Opacity ${pct}%`}>
          {pct}%
        </span>
      ) : null}
    </span>
  );
}
