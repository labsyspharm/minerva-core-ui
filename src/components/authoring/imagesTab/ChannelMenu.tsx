import { useAuthorChannelNav } from "@/components/shared/channel/AuthorChannelNav";
import { MoreMenu } from "@/components/shared/MoreMenu";
import { resetContrastToAuto } from "@/lib/imaging/channelColorTools";
import { isGmmEligible } from "@/lib/imaging/channelKind";
import { type ChannelState, findChannel } from "@/lib/imaging/channelState";
import type { ImageChannelChip } from "@/lib/imaging/imageChannelOverview";

/**
 * A channel line's "⋯" (when contrast is editable here), whose Reset to auto
 * limits sets the style `chip` edits to the channel's fitted range.
 */
export function ChannelMenu(props: {
  chip: ImageChannelChip;
  state: ChannelState;
}) {
  const { chip, state } = props;
  const editing = useAuthorChannelNav();
  // Where the GMM fit applies: intensity, not 8-bit or H&E.
  const sc = findChannel(state, chip.sourceId);
  if (
    editing?.contrastEditable === false ||
    !sc ||
    !isGmmEligible(sc, state.sourceChannels)
  ) {
    return null;
  }
  const { groupId, groupRowId: rowId } = chip;
  return (
    <MoreMenu
      name={sc.name}
      items={[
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
      ]}
    />
  );
}
