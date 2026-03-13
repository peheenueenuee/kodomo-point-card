import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

export type ChildHomeData = {
  childName: string;
  activeCardId: string | null;
  cardName: string | null;
  pointBalance: number | null;
};

export async function getChildHome(childId: string): Promise<ChildHomeData | null> {
  const childSnap = await getDoc(doc(db, "children", childId));
  if (!childSnap.exists()) return null;

  const childData = childSnap.data() as { displayName: string; activeCardId: string | null };
  const { displayName: childName, activeCardId } = childData;

  if (!activeCardId) {
    return { childName, activeCardId: null, cardName: null, pointBalance: null };
  }

  const membershipSnap = await getDoc(doc(db, `pointCards/${activeCardId}/memberships`, childId));
  const pointBalance = membershipSnap.exists()
    ? (membershipSnap.data().pointBalance as number)
    : null;

  const cardSnap = await getDoc(doc(db, "pointCards", activeCardId));
  const cardName = cardSnap.exists() ? (cardSnap.data().name as string) : null;

  return { childName, activeCardId, cardName, pointBalance };
}
