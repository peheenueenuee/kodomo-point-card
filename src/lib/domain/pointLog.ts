import {
  collection,
  query,
  getDocs,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { PointLogReason } from "@/types/firestore";

export type PointLogWithId = {
  id: string;
  delta: number;
  reason: PointLogReason;
  reasonDetail: string;
  taskId: string | null;
  ticketId: string | null;
  benefitId: string | null;
  redemptionRequestId: string | null;
  operatorUserId: string | null;
  createdAt: Date;
};

export async function getPointLogs(
  cardId: string,
  membershipId: string,
  maxCount = 50
): Promise<PointLogWithId[]> {
  const logsRef = collection(
    db,
    `pointCards/${cardId}/memberships/${membershipId}/pointLogs`
  );
  const q = query(logsRef, orderBy("createdAt", "desc"), limit(maxCount));
  const snap = await getDocs(q);

  return snap.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      delta: data.delta,
      reason: data.reason,
      reasonDetail: data.reasonDetail ?? "",
      taskId: data.taskId ?? null,
      ticketId: data.ticketId ?? null,
      benefitId: data.benefitId ?? null,
      redemptionRequestId: data.redemptionRequestId ?? null,
      operatorUserId: data.operatorUserId ?? null,
      createdAt: data.createdAt?.toDate?.() ?? new Date(),
    };
  });
}
