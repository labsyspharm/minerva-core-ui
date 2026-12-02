import { createContext, useContext } from "react";

/** What the Images tab's channel editors can do with the open images. */
export type ChannelEditing = {
  ensureChannelHistograms?: (channelIds: string[]) => Promise<void>;
  /** False when contrast is baked into the pixels (JPEG stories): no editor. */
  contrastEditable?: boolean;
};

const ChannelEditingContext = createContext<ChannelEditing | null>(null);

export const ChannelEditingProvider = ChannelEditingContext.Provider;

export function useChannelEditing(): ChannelEditing | null {
  return useContext(ChannelEditingContext);
}
