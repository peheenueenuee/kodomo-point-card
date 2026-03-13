import {
  doc,
  collection,
  setDoc,
  updateDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";

export type CheckInTaskWithId = {
  id: string;
  title: string;
  icon: string;
  pointAmount: number;
  dailyLimit: number;
  displayStartTime: string;
  displayEndTime: string;
  isAttendance: boolean;
  isActive: boolean;
  sortOrder: number;
};

export type CheckInTaskInput = {
  title: string;
  icon: string;
  pointAmount: number;
  dailyLimit: number;
  displayStartTime: string;
  displayEndTime: string;
  isAttendance: boolean;
};

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

// ─── バリデーション ────────────────────────────────────────────────────────────

export function validateCheckInTaskInput(
  input: CheckInTaskInput
): string | null {
  if (!input.title.trim()) return "タイトルを入力してください";
  if (input.pointAmount < 0) return "ポイントは0以上で入力してください";
  if (!Number.isInteger(input.pointAmount)) return "ポイントは整数で入力してください";
  if (input.dailyLimit < 1) return "1日の上限は1以上で入力してください";
  if (!TIME_REGEX.test(input.displayStartTime)) return "開始時刻をHH:mm形式で入力してください";
  if (!TIME_REGEX.test(input.displayEndTime)) return "終了時刻をHH:mm形式で入力してください";
  return null;
}

// ─── createCheckInTask ────────────────────────────────────────────────────────

export async function createCheckInTask(
  cardId: string,
  input: CheckInTaskInput
): Promise<string> {
  const taskId = crypto.randomUUID();
  const tasksRef = collection(db, `pointCards/${cardId}/checkInTasks`);

  // 既存タスク数を sortOrder として使用
  const existing = await getDocs(tasksRef);
  const sortOrder = existing.docs.length;

  const taskRef = doc(db, `pointCards/${cardId}/checkInTasks`, taskId);
  await setDoc(taskRef, {
    ...input,
    isActive: true,
    sortOrder,
    createdAt: serverTimestamp(),
  });

  return taskId;
}

// ─── updateCheckInTask ────────────────────────────────────────────────────────

export async function updateCheckInTask(
  cardId: string,
  taskId: string,
  input: Partial<CheckInTaskInput & { isActive: boolean; sortOrder: number }>
): Promise<void> {
  const taskRef = doc(db, `pointCards/${cardId}/checkInTasks`, taskId);
  await updateDoc(taskRef, {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

// ─── getCheckInTasks ──────────────────────────────────────────────────────────

export async function getCheckInTasks(
  cardId: string
): Promise<CheckInTaskWithId[]> {
  const tasksRef = collection(db, `pointCards/${cardId}/checkInTasks`);
  const q = query(tasksRef, orderBy("sortOrder", "asc"));
  const snap = await getDocs(q);

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<CheckInTaskWithId, "id">),
  }));
}
