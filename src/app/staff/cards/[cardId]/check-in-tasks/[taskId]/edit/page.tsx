"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import {
  updateCheckInTask,
  validateCheckInTaskInput,
  CheckInTaskInput,
  CheckInTaskWithId,
} from "@/lib/domain/checkInTask";
import { CheckInTaskForm } from "@/components/CheckInTaskForm";
import { getDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

export default function EditCheckInTaskPage() {
  const { loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const router = useRouter();
  const cardId = params.cardId as string;
  const taskId = params.taskId as string;

  const [values, setValues] = useState<CheckInTaskInput>({
    title: "",
    icon: "✅",
    pointAmount: 0,
    dailyLimit: 1,
    displayStartTime: "00:00",
    displayEndTime: "23:59",
    isAttendance: false,
  });
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!cardId || !taskId) return;
    getDoc(
      doc(db, `pointCards/${cardId}/checkInTasks`, taskId)
    ).then((snap) => {
      if (snap.exists()) {
        const data = snap.data() as CheckInTaskWithId;
        setValues({
          title: data.title,
          icon: data.icon,
          pointAmount: data.pointAmount,
          dailyLimit: data.dailyLimit,
          displayStartTime: data.displayStartTime,
          displayEndTime: data.displayEndTime,
          isAttendance: data.isAttendance,
        });
        setIsActive(data.isActive);
      }
      setDataLoading(false);
    });
  }, [cardId, taskId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const validationError = validateCheckInTaskInput(values);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await updateCheckInTask(cardId, taskId, { ...values, isActive });
      router.push(`/staff/cards/${cardId}/check-in-tasks`);
    } catch {
      setError("更新に失敗しました。もう一度お試しください");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-sm mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link
            href={`/staff/cards/${cardId}/check-in-tasks`}
            className="text-gray-400 hover:text-gray-600"
          >
            ←
          </Link>
          <h1 className="text-xl font-bold text-gray-900">タスクを編集</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <CheckInTaskForm values={values} onChange={setValues} error={error} />

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 accent-blue-600"
            />
            <span className="text-sm text-gray-700">タスクを有効にする</span>
          </label>

          <button
            type="submit"
            disabled={submitting || !values.title.trim()}
            className="w-full bg-blue-600 text-white rounded-xl py-3 text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? "保存中..." : "保存する"}
          </button>
        </form>
      </div>
    </div>
  );
}
