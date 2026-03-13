import {
  doc,
  collection,
  setDoc,
  updateDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  arrayUnion,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";

export type PointCardWithId = {
  id: string;
  title: string;
  description: string;
  ownerUserIds: string[];
  isActive: boolean;
};

type CreatePointCardInput = {
  title: string;
  description: string;
};

// ─── createPointCard ──────────────────────────────────────────────────────────

export async function createPointCard(
  input: CreatePointCardInput,
  ownerUserId: string
): Promise<string> {
  if (!input.title.trim()) throw new Error("タイトルを入力してください");

  const cardId = crypto.randomUUID();
  const cardRef = doc(db, "pointCards", cardId);

  await setDoc(cardRef, {
    title: input.title.trim(),
    description: input.description,
    ownerUserIds: [ownerUserId],
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // オーナーの managedCardIds に追加
  const userRef = doc(db, "users", ownerUserId);
  await updateDoc(userRef, {
    managedCardIds: arrayUnion(cardId),
    updatedAt: serverTimestamp(),
  });

  return cardId;
}

// ─── updatePointCard ──────────────────────────────────────────────────────────

type UpdatePointCardInput = Partial<{
  title: string;
  description: string;
  isActive: boolean;
}>;

export async function updatePointCard(
  cardId: string,
  input: UpdatePointCardInput
): Promise<void> {
  const cardRef = doc(db, "pointCards", cardId);
  await updateDoc(cardRef, {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

// ─── getPointCardsByOwner ─────────────────────────────────────────────────────

export async function getPointCardsByOwner(
  ownerUserId: string
): Promise<PointCardWithId[]> {
  const cardsRef = collection(db, "pointCards");
  const q = query(cardsRef, where("ownerUserIds", "array-contains", ownerUserId));
  const snap = await getDocs(q);

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<PointCardWithId, "id">),
  }));
}
