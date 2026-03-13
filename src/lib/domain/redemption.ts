import {
  collection,
  doc,
  addDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  increment,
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

type ApproveParams = {
  requestId: string;
  cardId: string;
  childId: string;
  pointCost: number;
};

export async function approveRedemptionRequest(params: ApproveParams): Promise<void> {
  const { requestId, cardId, childId, pointCost } = params;
  await updateDoc(doc(db, "redemptionRequests", requestId), {
    status: "approved",
    updatedAt: serverTimestamp(),
  });
  await updateDoc(doc(db, `pointCards/${cardId}/memberships`, childId), {
    pointBalance: increment(-pointCost),
    updatedAt: serverTimestamp(),
  });
}

export async function rejectRedemptionRequest(requestId: string): Promise<void> {
  await updateDoc(doc(db, "redemptionRequests", requestId), {
    status: "rejected",
    updatedAt: serverTimestamp(),
  });
}

export async function cancelRedemptionRequest(requestId: string): Promise<void> {
  await updateDoc(doc(db, "redemptionRequests", requestId), {
    status: "cancelled",
    updatedAt: serverTimestamp(),
  });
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
