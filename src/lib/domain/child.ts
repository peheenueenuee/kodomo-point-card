import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
  arrayUnion,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";

export type ChildWithId = {
  id: string;
  displayName: string;
  parentIds: string[];
  activeCardId: string | null;
  colorTheme: string;
};

export type ChildWithBalance = ChildWithId & {
  pointBalance: number | null;
};

// ─── バリデーション ────────────────────────────────────────────────────────────

export function validateChildName(name: string): string | null {
  if (!name.trim()) return "名前を入力してください";
  return null;
}

// ─── createChild ──────────────────────────────────────────────────────────────

export async function createChild(
  displayName: string,
  parentUserId: string
): Promise<string> {
  const childId = crypto.randomUUID();
  const childRef = doc(db, "children", childId);

  await setDoc(childRef, {
    displayName,
    parentIds: [parentUserId],
    activeCardId: null,
    colorTheme: "default",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // 保護者の childIds に追加
  const userRef = doc(db, "users", parentUserId);
  await updateDoc(userRef, {
    childIds: arrayUnion(childId),
    updatedAt: serverTimestamp(),
  });

  return childId;
}

// ─── getChildrenByParent ──────────────────────────────────────────────────────

export async function getChildrenByParent(
  parentUserId: string
): Promise<ChildWithId[]> {
  const userSnap = await getDoc(doc(db, "users", parentUserId));
  if (!userSnap.exists()) return [];

  const { childIds = [] } = userSnap.data() as { childIds: string[] };
  if (childIds.length === 0) return [];

  const childDocs = await Promise.all(
    childIds.map((id) => getDoc(doc(db, "children", id)))
  );

  return childDocs
    .filter((snap) => snap.exists())
    .map((snap) => ({
      id: snap.id,
      ...(snap.data() as Omit<ChildWithId, "id">),
    }));
}

// ─── getChildrenWithBalance ───────────────────────────────────────────────────

export async function getChildrenWithBalance(
  parentUserId: string
): Promise<ChildWithBalance[]> {
  const children = await getChildrenByParent(parentUserId);

  const results = await Promise.all(
    children.map(async (child) => {
      if (!child.activeCardId) {
        return { ...child, pointBalance: null };
      }

      // membership ドキュメント: /pointCards/{cardId}/memberships/{membershipId}
      // membershipId は childId と同じ規則で特定できないため、
      // childId で membership を検索する簡易実装として
      // /pointCards/{activeCardId}/memberships/{childId} のパスを試みる
      const membershipSnap = await getDoc(
        doc(db, `pointCards/${child.activeCardId}/memberships`, child.id)
      );

      if (!membershipSnap.exists()) {
        return { ...child, pointBalance: null };
      }

      const { pointBalance } = membershipSnap.data() as { pointBalance: number };
      return { ...child, pointBalance };
    })
  );

  return results;
}
