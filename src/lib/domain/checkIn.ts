import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  query,
  where,
  orderBy,
  increment,
  serverTimestamp,
  Timestamp,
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

export async function getCheckInDates(
  cardId: string,
  childId: string,
  year: number,
  month: number // 1-indexed
): Promise<string[]> {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);

  const logsRef = collection(
    db,
    `pointCards/${cardId}/memberships/${childId}/pointLogs`
  );
  const q = query(
    logsRef,
    where("reason", "==", "checkin"),
    where("createdAt", ">=", Timestamp.fromDate(start)),
    where("createdAt", "<", Timestamp.fromDate(end)),
    orderBy("createdAt", "asc")
  );
  const snap = await getDocs(q);

  const dateSet = new Set<string>();
  snap.docs.forEach((d) => {
    const date: Date = d.data().createdAt.toDate();
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    dateSet.add(key);
  });

  return Array.from(dateSet);
}
