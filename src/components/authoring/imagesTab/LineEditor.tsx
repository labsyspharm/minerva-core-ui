import type { ComponentPropsWithRef, ReactNode } from "react";
import { ChannelEditor } from "@/components/shared/channel/ChannelEditor";
import { ChannelVisibilitySwatch } from "@/components/shared/channel/ChannelVisibilitySwatch";
import { cx } from "@/components/shared/cx";
import { dragHandleClass } from "@/components/shared/DragDrop";
import minervaTheme from "@/components/shared/minervaTheme.module.css";
import type { ImageChannelChip } from "@/lib/imaging/imageChannelOverview";
import {
  ChannelChip,
  type ChannelChipProps,
  type ChipDragHandle,
} from "./ChannelChip";
import styles from "./Split.module.css";

/**
 * A channel line, an open group's or an image's. Its chip, like its eye,
 * toggles it. With `drag`, its chip and grip drag it.
 */
export function LineEditor(props: {
  editing: ImageChannelChip;
  chip: ChannelChipProps;
  actions: ReactNode;
  /** In its histogram's place. */
  mid?: ReactNode;
  root?: ComponentPropsWithRef<"div">;
  drag?: ChipDragHandle & {
    title: string;
    gripRef?: (el: HTMLElement | null) => void;
  };
}) {
  const { chip, drag } = props;
  return (
    <ChannelEditor
      chip={props.editing}
      root={{
        ...props.root,
        className: cx(
          styles.chLine,
          minervaTheme.quietRow,
          props.root?.className,
        ),
      }}
      label={
        <div className={styles.lineLabel}>
          <span className={styles.lineEye}>
            <ChannelVisibilitySwatch
              visible={chip.pressed}
              title={chip.pressed ? "Hide" : "Show"}
              ariaLabel={chip.ariaLabel}
              blocked={chip.blocked}
              onClick={chip.onClick}
            />
          </span>
          {drag ? (
            <span
              ref={drag.gripRef}
              className={cx(dragHandleClass, styles.lineHandle)}
              title={drag.title}
              aria-hidden
              {...drag.listeners}
            >
              ⋮⋮
            </span>
          ) : null}
          <ChannelChip {...chip} unused={false} drag={drag} />
        </div>
      }
      mid={props.mid}
      actions={<span className={styles.moreSlot}>{props.actions}</span>}
    />
  );
}
