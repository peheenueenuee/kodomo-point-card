"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getCheckInTasks, CheckInTaskWithId } from "@/lib/domain/checkInTask";
import { checkIn } from "@/lib/domain/checkIn";
import { getChildHome } from "@/lib/domain/childHome";

export default function CheckInPage() {
  const router = useRouter();
  const [childId, setChildId] = useState<string | null>(null);
  const [cardId, setCardId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<CheckInTaskWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    async function load() {
      // child_session cookie を API 経由で取得
      const res = await fetch("/api/child-session");
      if (!res.ok) {
        router.replace("/child-login/expired");
        return;
      }
      const { childId: cid } = await res.json() as { childId: string };
      setChildId(cid);

      const home = await getChildHome(cid);
      if (!home?.activeCardId) {
        setLoading(false);
        return;
      }
      setCardId(home.activeCardId);

      const checkInTasks = await getCheckInTasks(home.activeCardId);
      setTasks(checkInTasks);
      setLoading(false);
    }
    load();
  }, [router]);

  async function handleCheckIn(task: CheckInTaskWithId) {
    if (!childId || !cardId) return;
    setChecking(task.id);
    try {
      await checkIn({
        cardId,
        childId,
        checkInTaskId: task.id,
        taskName: task.title,
        pointAmount: task.pointAmount,
      });
      setDone(true);
      setTimeout(() => router.push("/child"), 1500);
    } catch (err) {
      console.error(err);
      setChecking(null);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-50">
        <div className="text-gray-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-blue-50 gap-4">
        <p className="text-6xl">🎉</p>
        <p className="text-xl font-bold text-blue-800">チェックイン完了！</p>
        <p className="text-sm text-gray-500">ホームに戻ります...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-50 pb-8">
      <div className="bg-white border-b px-4 py-3 flex items-center gap-3">
        <Link href="/child" className="text-gray-400 hover:text-gray-600">←</Link>
        <h1 className="text-lg font-bold text-blue-800">チェックイン</h1>
      </div>

      <div className="max-w-sm mx-auto p-4 space-y-3">
        {!cardId ? (
          <p className="text-center text-gray-500 text-sm py-12">
            カードがありません
          </p>
        ) : tasks.length === 0 ? (
          <p className="text-center text-gray-500 text-sm py-12">
            チェックインタスクがありません
          </p>
        ) : (
            tasks.map((task) => (
            <button
              key={task.id}
              onClick={() => handleCheckIn(task)}
              disabled={checking !== null}
              className="w-full flex items-center justify-between p-4 bg-white rounded-xl border hover:border-blue-400 active:scale-95 active:bg-blue-50 disabled:opacity-50 transition-all duration-150"
            >
              <div className="text-left">
                <p className="font-medium text-gray-900">{task.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  +{task.pointAmount}ポイント
                </p>
              </div>
              <span className="text-2xl">{task.icon || "✅"}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
