import {
  EyeIcon,
  EyeOffIcon,
} from "@/components/shared/channel/ChannelVisibilitySwatch";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { clampImageOpacity } from "@/lib/imaging/imageOpacity";
import { type Image, useDocumentStore } from "@/lib/stores/documentStore";
import { setImageOpacity } from "@/lib/stores/storeUtils";
import { cx } from "./cx";
import styles from "./ImageEye.module.css";

/**
 * An image's eye: a click hides the image (opacity 0) or shows it (full),
 * one undo step. Open while shown, with its opacity beside it when under 100%
 * (from a story); dimmed when none of its channels are on screen.
 */
export function ImageEye(props: {
  image: Image;
  label: string;
  drawn: boolean;
}) {
  const { image, label } = props;
  const pct = Math.round(clampImageOpacity(image.opacity) * 100);
  const shown = pct > 0;
  return (
    <button
      type="button"
      className={cx(
        minervaTheme.focusRing,
        styles.eye,
        !props.drawn && styles.off,
      )}
      title={shown ? "Hide image" : "Show image"}
      aria-label={`${shown ? "Hide" : "Show"} ${label}`}
      onClick={() => {
        const doc = useDocumentStore.getState();
        doc.setImages(setImageOpacity(doc.images, image.id, shown ? 0 : 1));
      }}
    >
      {shown && pct < 100 ? <span className={styles.pct}>{pct}%</span> : null}
      {shown ? <EyeIcon /> : <EyeOffIcon />}
    </button>
  );
}
