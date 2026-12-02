import { StoryAuthorOverflowMenu } from "@/components/authoring/StoryAuthorOverflowMenu";
import { cx } from "@/components/shared/cx";
import PlayIcon from "@/components/shared/icons/play.svg?react";
import RedoIcon from "@/components/shared/icons/redo.svg?react";
import UndoIcon from "@/components/shared/icons/undo.svg?react";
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
import styles from "./StoryTitleBar.module.css";

export type StoryTitleBarProps = {
  onReturnToLibrary: () => void;
  onExport: () => void;
  onEnterPlaybackPreview: () => void;
  playbackPreviewDisabled?: boolean;
};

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

  return (
    <section
      className={cx(minervaTheme.bar, styles.banner)}
      aria-label="Story title"
    >
      <div className={styles.leading}>
        <StoryAuthorOverflowMenu
          onReturnToLibrary={props.onReturnToLibrary}
          onExport={props.onExport}
          triggerClassName={styles.leadingButton}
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
