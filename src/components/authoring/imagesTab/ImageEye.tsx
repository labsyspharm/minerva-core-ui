import { ChannelVisibilitySwatch } from "@/components/shared/channel/ChannelVisibilitySwatch";
import { clampImageOpacity } from "@/lib/imaging/imageOpacity";
import { type Image, useDocumentStore } from "@/lib/stores/documentStore";
import styles from "./Split.module.css";

/**
 * An image's eye, first on its line: a click hides the image (opacity 0) or
 * shows it again at the opacity it had, one undo step. An eye while shown
 * (an empty slot hidden), with its opacity under it when under 100% (from a
 * story); dimmed when none of its channels are on screen.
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
    <>
      <span className={styles.eyeCell}>
        <ChannelVisibilitySwatch
          visible={shown}
          dim={!props.drawn}
          title={shown ? "Hide image" : "Show image"}
          ariaLabel={`${shown ? "Hide" : "Show"} ${label}`}
          onClick={() => {
            const doc = useDocumentStore.getState();
            doc.setImages(
              doc.images.map((im) =>
                im.id !== image.id
                  ? im
                  : shown
                    ? {
                        ...im,
                        opacity: 0,
                        shownOpacity: clampImageOpacity(im.opacity),
                      }
                    : {
                        ...im,
                        opacity: im.shownOpacity ?? 1,
                        shownOpacity: undefined,
                      },
              ),
            );
          }}
        />
      </span>
      {shown && pct < 100 ? (
        <span className={styles.imageOpacity} title={`Opacity ${pct}%`}>
          {pct}%
        </span>
      ) : null}
    </>
  );
}
