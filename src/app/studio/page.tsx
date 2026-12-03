import { StudioView } from "@/components/studio/StudioView";
import { PacketTabId } from "@/lib/sample-portfolio";

const VALID_TABS: PacketTabId[] = ["deckblatt", "anschreibe", "lebenslauf", "arbeitsproben"];

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const resolved = await searchParams;
  const tabCandidate = resolved?.tab as PacketTabId | undefined;
  const initialTab: PacketTabId =
    tabCandidate && VALID_TABS.includes(tabCandidate) ? tabCandidate : "anschreibe";

  return <StudioView initialTab={initialTab} />;
}
