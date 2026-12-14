import { useAuthorChannelNav } from "@/components/shared/channel/AuthorChannelNav";
import { MoreMenu } from "@/components/shared/MoreMenu";
import { resetContrastToAuto } from "@/lib/imaging/channelColorTools";
import {
  isGmmEligible,
  isImageChannel,
  isRgbDisplayChannel,
} from "@/lib/imaging/channelKind";
import { type ChannelState, findChannel } from "@/lib/imaging/channelState";
import type { ImageChannelChip } from "@/lib/imaging/imageChannelOverview";
import { DrawModePanel } from "./DrawModePanel";

/**
 * A channel line's "⋯" (when contrast is editable here), whose Reset to auto
 * limits sets the style `chip` edits to the channel's fitted range, and whose
 * Draw as picks a fill, contour lines or an IHC stain.
 */
export function ChannelMenu(props: {
  chip: ImageChannelChip;
  state: ChannelState;
}) {
  const { chip, state } = props;
  const editing = useAuthorChannelNav();
  const sc = findChannel(state, chip.sourceId);
  if (editing?.contrastEditable === false || !sc) return null;
  // Where the GMM fit applies: intensity, not 8-bit or H&E.
  const fits = isGmmEligible(sc, state.sourceChannels);
  // Draw modes: intensity channels, not H&E or masks.
  const drawable =
    isImageChannel(sc) && !isRgbDisplayChannel(sc, state.sourceChannels);
  if (!fits && !drawable) return null;
  const { groupId, groupRowId: rowId } = chip;
  return (
    <MoreMenu
      name={sc.name}
      items={[
        ...(fits
          ? [
              {
                label: "Reset to auto limits",
                // Not fitted yet (rows loaded with a story skip the automatic
                // fit): the pick fits it first.
                onSelect: () =>
                  void resetContrastToAuto(
                    sc.id,
                    groupId && rowId ? { groupId, rowId } : undefined,
                  ),
              },
            ]
          : []),
        ...(drawable
          ? [
              {
                label: "Draw as",
                panel: {
                  label: `Draw ${sc.name} as`,
                  render: (done: () => void) => (
                    <DrawModePanel
                      sourceId={sc.id}
                      rowId={groupId ? rowId : undefined}
                      onDone={done}
                    />
                  ),
                },
              },
            ]
          : []),
      ]}
    />
  );
}
