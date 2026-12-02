import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";
import { createPortal } from "react-dom";

type StripSlot = {
  node: HTMLElement | null;
  setNode: (el: HTMLElement | null) => void;
};

const SidebarStripSlotContext = createContext<StripSlot | null>(null);

/** Lets a tab's actions (Story's "+") sit on the sidebar's tab strip. */
export function SidebarStripSlotProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const value = useMemo(() => ({ node, setNode }), [node]);
  return (
    <SidebarStripSlotContext.Provider value={value}>
      {children}
    </SidebarStripSlotContext.Provider>
  );
}

export function SidebarStripSlot({ className }: { className?: string }) {
  const slot = useContext(SidebarStripSlotContext);
  return <div ref={slot?.setNode} className={className} />;
}

/** Puts `actions` on the tab strip (nothing until its slot mounts). */
export function CompactHeader({ actions }: { actions?: ReactNode }) {
  const node = useContext(SidebarStripSlotContext)?.node;
  return node ? createPortal(actions, node) : null;
}
