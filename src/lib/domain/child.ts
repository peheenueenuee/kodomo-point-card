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
