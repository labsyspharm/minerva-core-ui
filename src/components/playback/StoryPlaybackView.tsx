import { useState } from "react";
import { MadeWithMinerva } from "@/components/playback/MadeWithMinerva";
import { ChannelPanel } from "@/components/shared/channel/ChannelPanel";
import { cx } from "@/components/shared/cx";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { ImageViewer } from "@/components/shared/viewer/ImageViewer";
import {
  useViewerLayers,
  type ViewerLoaders,
} from "@/lib/imaging/viewerLayers";
import styles from "./StoryPlaybackView.module.css";

/** Info-panel row; quiet so readers pass over it. Disabled while the story is copied. */
function EditStoryButton(props: { onEdit: () => Promise<void> }) {
  const [opening, setOpening] = useState(false);
  return (
    <button
      type="button"
      disabled={opening}
      onClick={() => {
        setOpening(true);
        props.onEdit().catch((e: unknown) => {
          console.error("[minerva] could not open the editor", e);
          window.alert(
            e instanceof Error ? e.message : "Couldn't open the editor.",
          );
          setOpening(false);
        });
      }}
    >
      {opening ? "Opening editor…" : "Edit this story"}
    </button>
  );
}

/** CDN player's ChannelPanel + ImageViewer: StoryPlayerApp's viewer. */
export function StoryPlaybackView(
  props: ViewerLoaders & {
    /** True while image metadata is still opening. The channel list can render. */
    imagesLoading?: boolean;
    /** Adds "Edit this story" to the viewer's info panel. */
    onEdit?: () => Promise<void>;
  },
) {
  const { images, loaderList, mainSettingsList, imageLayers } = useViewerLayers(
    props,
    { paintExportColors: true },
  );

  return (
    <ChannelPanel noLoader={false} shown images={images}>
      <ImageViewer
        omeLoaderEntries={props.omeLoaderEntries}
        imageLayers={imageLayers}
        mainSettingsList={mainSettingsList}
        loaderList={loaderList}
        preserveDrawingBuffer={false}
        infoFooter={
          props.onEdit ? <EditStoryButton onEdit={props.onEdit} /> : undefined
        }
      />
      <MadeWithMinerva />
      {props.imagesLoading ? (
        <output
          className={cx(minervaTheme.loadingOverlay, styles.imageLoading)}
          aria-busy="true"
        >
          <div className={minervaTheme.spinner} />
        </output>
      ) : null}
    </ChannelPanel>
  );
}
