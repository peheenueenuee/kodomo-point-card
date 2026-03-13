import {
  collection,
  doc,
  addDoc,
  updateDoc,
  increment,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";

type CheckInParams = {
  cardId: string;
  childId: string;
  checkInTaskId: string;
  taskName: string;
  pointAmount: number;
};

export async function checkIn({
  cardId,
  childId,
  checkInTaskId,
  taskName,
  pointAmount,
}: CheckInParams): Promise<void> {
  const logsRef = collection(
    db,
    `pointCards/${cardId}/memberships/${childId}/pointLogs`
  );
  await addDoc(logsRef, {
    reason: "checkin",
    reasonDetail: taskName,
    delta: pointAmount,
    checkInTaskId,
    createdAt: serverTimestamp(),
  });

  const membershipRef = doc(db, `pointCards/${cardId}/memberships`, childId);
  await updateDoc(membershipRef, {
    pointBalance: increment(pointAmount),
    updatedAt: serverTimestamp(),
  });
}
