import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";

export type MembershipWithChild = {
  id: string;
  childId: string;
  cardId: string;
  pointBalance: number;
  isActive: boolean;
  childName: string;
};

export async function getMemberships(
  cardId: string
): Promise<MembershipWithChild[]> {
  const membershipsRef = collection(db, `pointCards/${cardId}/memberships`);
  const q = query(membershipsRef, orderBy("joinedAt", "desc"));
  const snap = await getDocs(q);

  const results = await Promise.all(
    snap.docs.map(async (memberSnap) => {
      const data = memberSnap.data() as Omit<MembershipWithChild, "id" | "childName">;
      const childSnap = await getDoc(doc(db, "children", data.childId));
      const childName = childSnap.exists()
        ? (childSnap.data().displayName as string)
        : "不明";

      return {
        id: memberSnap.id,
        ...data,
        childName,
      };
    })
  );

  return results;
}

export type MembershipWithCard = {
  cardId: string;
  cardName: string;
  pointBalance: number;
  isActive: boolean;
};

export async function getMembershipsByChild(
  childId: string,
  cardIds: string[]
): Promise<MembershipWithCard[]> {
  if (cardIds.length === 0) return [];

  const results = await Promise.all(
    cardIds.map(async (cardId) => {
      const membershipSnap = await getDoc(doc(db, `pointCards/${cardId}/memberships`, childId));
      if (!membershipSnap.exists()) return null;
      const data = membershipSnap.data() as { pointBalance: number; isActive: boolean };

      const cardSnap = await getDoc(doc(db, "pointCards", cardId));
      const cardName = cardSnap.exists() ? (cardSnap.data().name as string) : "不明";

      return { cardId, cardName, pointBalance: data.pointBalance, isActive: data.isActive };
    })
  );

  return results.filter((r): r is MembershipWithCard => r !== null);
}

export async function switchActiveCard(childId: string, cardId: string): Promise<void> {
  const childRef = doc(db, "children", childId);
  await updateDoc(childRef, { activeCardId: cardId, updatedAt: serverTimestamp() });
}

export async function issueCard(cardId: string, childId: string): Promise<void> {
  const membershipRef = doc(db, `pointCards/${cardId}/memberships`, childId);
  await setDoc(membershipRef, {
    childId,
    cardId,
    pointBalance: 0,
    isActive: true,
    joinedAt: serverTimestamp(),
  });

  const childRef = doc(db, "children", childId);
  const childSnap = await getDoc(childRef);
  if (childSnap.exists() && !childSnap.data().activeCardId) {
    await updateDoc(childRef, { activeCardId: cardId, updatedAt: serverTimestamp() });
  }
}
