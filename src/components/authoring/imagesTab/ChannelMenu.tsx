import { useChannelEditing } from "@/components/shared/channel/ChannelEditing";
import { useFeatureTableAttach } from "@/components/shared/channel/FeatureTable";
import { MoreMenu } from "@/components/shared/MoreMenu";
import { resetContrastToAuto } from "@/lib/imaging/channelColorTools";
import { isGmmEligible, isMaskChannel } from "@/lib/imaging/channelKind";
import { type ChannelState, findChannel } from "@/lib/imaging/channelState";
import type { ImageChannelChip } from "@/lib/imaging/imageChannelOverview";

/**
 * A channel line's "⋯": Reset to auto limits (when contrast is editable
 * here), which sets the style `chip` edits to the channel's fitted range,
 * and a mask's Attach feature table. Absent with neither.
 */
export function ChannelMenu(props: {
  chip: ImageChannelChip;
  state: ChannelState;
}) {
  const { chip, state } = props;
  const editing = useChannelEditing();
  const sc = findChannel(state, chip.sourceId);
  const table = useFeatureTableAttach(
    sc && isMaskChannel(sc) ? sc.id : undefined,
  );
  if (!sc) return null;
  // Where the GMM fit applies: intensity, not 8-bit or H&E.
  const fits =
    editing?.contrastEditable !== false &&
    isGmmEligible(sc, state.sourceChannels);
  const { groupId, groupRowId: rowId } = chip;
  const items = [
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
    ...(table.item ? [table.item] : []),
  ];
  return (
    <>
      {items.length > 0 ? <MoreMenu name={sc.name} items={items} /> : null}
      {table.dialog}
    </>
  );
}
