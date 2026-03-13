import {
  collection,
  doc,
  getDocs,
  getDoc,
  query,
  orderBy,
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
