import * as React from "react";
import { cx } from "@/components/shared/cx";
import MenuIcon from "@/components/shared/icons/menu.svg?react";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import { PanelIconButton } from "@/components/shared/panel/PanelButtons";
import { useClickOutside } from "@/components/shared/useClickOutside";
import type { DocumentData } from "@/lib/stores/documentSchema";
import { useDocumentStore } from "@/lib/stores/documentStore";
import { validateDocumentData } from "@/lib/stores/validateDocument";
import styles from "./StoryAuthorOverflowMenu.module.css";

function downloadStoryJsonExport(
  data: DocumentData,
  filename = "document.json",
): void {
  const clone = JSON.parse(JSON.stringify(data)) as unknown;
  const doc = validateDocumentData(clone);
  const blob = new Blob([JSON.stringify(doc, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export type StoryAuthorOverflowMenuProps = {
  onReturnToLibrary: () => void;
  onExport: () => void;
  /** The menu button's class. */
  triggerClassName?: string;
};

export function StoryAuthorOverflowMenu(props: StoryAuthorOverflowMenuProps) {
  const { onReturnToLibrary, onExport } = props;
  const [open, setOpen] = React.useState(false);
  const [exportChoice, setExportChoice] = React.useState(false);
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const waypointsOk = useDocumentStore((s) => s.waypoints.length > 0);

  const close = () => {
    setOpen(false);
    setExportChoice(false);
  };
  useClickOutside(open, close, [wrapRef]);

  return (
    <div className={styles.menuWrap} ref={wrapRef}>
      <PanelIconButton
        className={props.triggerClassName}
        title="Menu"
        aria-label="Menu"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={(e) => {
          e.stopPropagation();
          setExportChoice(false);
          setOpen((v) => !v);
        }}
      >
        <MenuIcon aria-hidden />
      </PanelIconButton>
      {open ? (
        <div className={minervaTheme.menu} role="menu">
          <button
            type="button"
            role="menuitem"
            className={minervaTheme.menuItem}
            onClick={(e) => {
              e.stopPropagation();
              close();
              onReturnToLibrary();
            }}
          >
            Back to library
          </button>
          <button
            type="button"
            role="menuitem"
            className={minervaTheme.menuItem}
            disabled={!waypointsOk}
            aria-expanded={exportChoice}
            onClick={(e) => {
              e.stopPropagation();
              if (!waypointsOk) return;
              setExportChoice((v) => !v);
            }}
          >
            Export story
          </button>
          {exportChoice ? (
            <>
              <button
                type="button"
                role="menuitem"
                className={cx(minervaTheme.menuItem, styles.exportChoice)}
                onClick={(e) => {
                  e.stopPropagation();
                  close();
                  onExport();
                }}
              >
                Full export
              </button>
              <button
                type="button"
                role="menuitem"
                className={cx(minervaTheme.menuItem, styles.exportChoice)}
                onClick={(e) => {
                  e.stopPropagation();
                  close();
                  downloadStoryJsonExport(
                    useDocumentStore.getState().toDocumentData(),
                  );
                }}
              >
                Save config JSON
              </button>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
