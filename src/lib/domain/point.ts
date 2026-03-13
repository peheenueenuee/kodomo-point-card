import {
  doc,
  collection,
  updateDoc,
  addDoc,
  serverTimestamp,
  increment,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";

// ─── バリデーション ────────────────────────────────────────────────────────────

export function validatePointInput(value: number): string | null {
  if (!Number.isInteger(value)) return "整数で入力してください";
  if (value < 1) return "1以上のポイントを入力してください";
  if (value > 9999) return "9999以下のポイントを入力してください";
  return null;
}

// ─── givePointManually ────────────────────────────────────────────────────────

type GivePointParams = {
  cardId: string;
  membershipId: string;
  delta: number;
  operatorUserId: string;
  reasonDetail: string;
};

export async function givePointManually(params: GivePointParams): Promise<void> {
  const { cardId, membershipId, delta, operatorUserId, reasonDetail } = params;

  const membershipRef = doc(
    db,
    `pointCards/${cardId}/memberships`,
    membershipId
  );

  await updateDoc(membershipRef, {
    pointBalance: increment(delta),
    updatedAt: serverTimestamp(),
  });

  const logsRef = collection(
    db,
    `pointCards/${cardId}/memberships/${membershipId}/pointLogs`
  );

  await addDoc(logsRef, {
    delta,
    reason: "manual" as const,
    reasonDetail,
    taskId: null,
    ticketId: null,
    benefitId: null,
    redemptionRequestId: null,
    operatorUserId,
    createdAt: serverTimestamp(),
  });
}
