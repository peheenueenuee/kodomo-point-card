"use client";

import { useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import {
  createCheckInTask,
  validateCheckInTaskInput,
  CheckInTaskInput,
} from "@/lib/domain/checkInTask";
import { CheckInTaskForm } from "@/components/CheckInTaskForm";

const DEFAULT_VALUES: CheckInTaskInput = {
  title: "",
  icon: "✅",
  pointAmount: 10,
  dailyLimit: 1,
  displayStartTime: "00:00",
  displayEndTime: "23:59",
  isAttendance: false,
};

export default function NewCheckInTaskPage() {
  const { loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const router = useRouter();
  const cardId = params.cardId as string;
  const [values, setValues] = useState<CheckInTaskInput>(DEFAULT_VALUES);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
      await createCheckInTask(cardId, values);
      router.push(`/staff/cards/${cardId}/check-in-tasks`);
    } catch {
      setError("作成に失敗しました。もう一度お試しください");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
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
          <h1 className="text-xl font-bold text-gray-900">タスクを追加</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <CheckInTaskForm values={values} onChange={setValues} error={error} />

          <button
            type="submit"
            disabled={submitting || !values.title.trim()}
            className="w-full bg-blue-600 text-white rounded-xl py-3 text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? "作成中..." : "追加する"}
          </button>
        </form>
      </div>
    </div>
  );
}
