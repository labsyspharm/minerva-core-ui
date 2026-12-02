import { cx } from "@/components/shared/cx";
import MenuIcon from "@/components/shared/icons/menu.svg?react";
import PlayIcon from "@/components/shared/icons/play.svg?react";
import RedoIcon from "@/components/shared/icons/redo.svg?react";
import UndoIcon from "@/components/shared/icons/undo.svg?react";
import { MoreMenu } from "@/components/shared/MoreMenu";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import { StorySpines } from "@/components/shared/StorySpines";
import { TruncatedName } from "@/components/shared/TruncatedName";
import { UNTITLED_STORY } from "@/lib/persistence/storyPersistence";
import { useDocumentStore } from "@/lib/stores/documentStore";
import {
  documentRedo,
  documentUndo,
  useCanDocumentRedo,
  useCanDocumentUndo,
} from "@/lib/stores/documentUndo";
import { validateDocumentData } from "@/lib/stores/validateDocument";
import styles from "./StoryTitleBar.module.css";

export type StoryTitleBarProps = {
  onReturnToLibrary: () => void;
  onExport: () => void;
  onEnterPlaybackPreview: () => void;
  playbackPreviewDisabled?: boolean;
};

/** Downloads the story as the document.json that Import story reads. */
function downloadStory(): void {
  const data = useDocumentStore.getState().toDocumentData();
  const doc = validateDocumentData(JSON.parse(JSON.stringify(data)));
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "document.json";
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * The author's bar: menu, wordmark, undo and redo, the story's title (a
 * name: a click, its pencil or F2 renames it; autosave keeps it) and Preview.
 */
export function StoryTitleBar(props: StoryTitleBarProps) {
  const title = useDocumentStore((s) => s.metadata.title ?? "");
  const untitled = !title.trim();
  const setMetadata = useDocumentStore((s) => s.setMetadata);
  const canUndo = useCanDocumentUndo();
  const canRedo = useCanDocumentRedo();
  const hasWaypoints = useDocumentStore((s) => s.waypoints.length > 0);

  return (
    <section
      className={cx(minervaTheme.bar, styles.banner)}
      aria-label="Story title"
    >
      <div className={styles.leading}>
        <MoreMenu
          name="Story"
          title="Menu"
          icon={<MenuIcon aria-hidden />}
          variant="header"
          align="start"
          triggerClassName={styles.leadingButton}
          items={[
            { label: "Back to library", onSelect: props.onReturnToLibrary },
            {
              label: "Export story",
              disabled: !hasWaypoints,
              onSelect: props.onExport,
            },
            {
              label: "Download story",
              disabled: !hasWaypoints,
              onSelect: downloadStory,
            },
          ]}
        />
        <span className={cx(minervaTheme.wordmark, styles.wordmark)}>
          Minerva
        </span>
        <PanelIconButton
          className={styles.leadingButton}
          onClick={() => documentUndo()}
          disabled={!canUndo}
          title="Undo"
          aria-label="Undo"
        >
          <UndoIcon aria-hidden />
        </PanelIconButton>
        <PanelIconButton
          className={styles.leadingButton}
          onClick={() => documentRedo()}
          disabled={!canRedo}
          title="Redo"
          aria-label="Redo"
        >
          <RedoIcon aria-hidden />
        </PanelIconButton>
      </div>
      <div className={styles.titleRow}>
        <StorySpines />
        <TruncatedName
          name={untitled ? UNTITLED_STORY : title}
          className={styles.title}
          boxClassName={styles.titleBox}
          // Cleared, an untitled story stays so.
          onRenamed={(next) => next !== title && setMetadata({ title: next })}
        >
          {(text, id, rename) => (
            <button
              type="button"
              id={id}
              className={cx(
                minervaTheme.field,
                styles.titleDisplay,
                untitled && styles.untitled,
              )}
              onClick={rename}
            >
              {text}
            </button>
          )}
        </TruncatedName>
      </div>
      <PanelIconButton
        className={styles.play}
        onClick={props.onEnterPlaybackPreview}
        disabled={props.playbackPreviewDisabled}
        title="Preview story"
        aria-label="Preview story"
      >
        <PlayIcon aria-hidden />
      </PanelIconButton>
    </section>
  );
}
