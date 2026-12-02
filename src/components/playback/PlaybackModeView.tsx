import type { ReactNode } from "react";
import { AuthorView } from "@/components/authoring/AuthorSidebar";
import { ImageExporter } from "@/components/playback/ImageExporter";
import { MadeWithMinerva } from "@/components/playback/MadeWithMinerva";
import {
  PresentationFrame,
  PresentationNav,
  PresentationRibbon,
} from "@/components/playback/Presentation";
import { ChannelPanel } from "@/components/shared/channel/ChannelPanel";
import type { DicomIndex } from "@/lib/imaging/dicomIndex";
import type { OmeLoaderEntry } from "@/lib/imaging/loaderEntries";
import type { Image } from "@/lib/stores/documentStore";
import type { StoryExportMode } from "@/lib/storyExport/storyBundle";
import styles from "./PlaybackModeView.module.css";

export type PlaybackModeViewProps = {
  viewer: ReactNode;
  imagesPanel: ReactNode;
  noLoader: boolean;
  ioState: null | string;
  stopExport: () => void;
  presenting: boolean;
  /** Images the viewer paints (export colors for ungrouped channels while presenting). */
  viewerImages: Image[];
  directory_handle: FileSystemDirectoryHandle;
  exitPlaybackPreview?: () => void;
  dicomIndexList: DicomIndex[];
  omeLoaderEntries: OmeLoaderEntry[];
  exportMode?: StoryExportMode;
  /** Offer "Update story only": rewrite the story files, not the images. */
  canUpdateStoryOnly?: boolean;
};

/**
 * Authoring and Story preview share one tree so the viewer's Deck is never
 * unmounted: a remount would re-init already-finalized deck.gl layers.
 */
export const PlaybackModeView = (props: PlaybackModeViewProps) => {
  const { presenting } = props;

  return (
    <div className={styles.modeViewport}>
      <div className={styles.authorViewport}>
        <PresentationFrame active={presenting}>
          {presenting ? (
            <PresentationRibbon
              exitPlaybackPreview={props.exitPlaybackPreview}
            />
          ) : null}
          <AuthorView
            imagesPanel={props.imagesPanel}
            previewNav={presenting ? <PresentationNav /> : undefined}
            viewer={
              <ChannelPanel
                shown={presenting}
                noLoader={props.noLoader}
                images={props.viewerImages}
              >
                {props.viewer}
                {presenting ? <MadeWithMinerva /> : null}
              </ChannelPanel>
            }
          />
        </PresentationFrame>
      </div>
      {props.ioState === "EXPORTING" ? (
        <ImageExporter
          stopExport={props.stopExport}
          dicomIndexList={props.dicomIndexList}
          omeLoaderEntries={props.omeLoaderEntries}
          directory_handle={props.directory_handle}
          exportMode={props.exportMode}
          canUpdateStoryOnly={props.canUpdateStoryOnly}
        />
      ) : null}
    </div>
  );
};
