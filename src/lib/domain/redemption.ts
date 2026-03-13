import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";

type CreateRedemptionParams = {
  childId: string;
  cardId: string;
  benefitId: string;
  benefitName: string;
  pointCost: number;
};

export type RedemptionRequest = {
  id: string;
  childId: string;
  cardId: string;
  benefitId: string;
  benefitName: string;
  pointCost: number;
  status: "pending" | "approved" | "rejected" | "cancelled";
};

export async function createRedemptionRequest(
  params: CreateRedemptionParams
): Promise<string> {
  const ref = await addDoc(collection(db, "redemptionRequests"), {
    ...params,
    status: "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getRedemptionRequests(childId: string): Promise<RedemptionRequest[]> {
  const q = query(
    collection(db, "redemptionRequests"),
    where("childId", "==", childId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as RedemptionRequest));
}

export async function getRedemptionRequestsByCard(cardId: string): Promise<RedemptionRequest[]> {
  const q = query(
    collection(db, "redemptionRequests"),
    where("cardId", "==", cardId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as RedemptionRequest));
}
