"use client";

import { useState, FormEvent, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { validatePointInput, givePointManually } from "@/lib/domain/point";
import { getDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

export default function GivePointPage() {
  const { user, loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const router = useRouter();
  const childId = params.childId as string;

  const [childName, setChildName] = useState("");
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [pointInput, setPointInput] = useState("");
  const [memo, setMemo] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!childId) return;
    getDoc(doc(db, "children", childId)).then((snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setChildName(data.displayName);
        setActiveCardId(data.activeCardId ?? null);
      }
      setDataLoading(false);
    });
  }, [childId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const delta = parseInt(pointInput, 10);
    const validationError = validatePointInput(delta);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!activeCardId) {
      setError("アクティブなカードがありません");
      return;
    }

    if (!user) return;

    setSubmitting(true);
    try {
      await givePointManually({
        cardId: activeCardId,
        membershipId: childId, // membership ID = childId の規則
        delta,
        operatorUserId: user.uid,
        reasonDetail: memo.trim() || "手動付与",
      });
      router.push(`/parent/children/${childId}`);
    } catch {
      setError("付与に失敗しました。もう一度お試しください");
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
            href={`/parent/children/${childId}`}
            className="text-gray-400 hover:text-gray-600"
          >
            ←
          </Link>
          <h1 className="text-xl font-bold text-gray-900">
            {childName} にポイント付与
          </h1>
        </div>

        {!activeCardId ? (
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm">
              アクティブなカードがないため付与できません
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-300 text-red-700 text-sm rounded-lg px-4 py-3"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="point"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                ポイント数
              </label>
              <input
                id="point"
                type="number"
                min="1"
                max="9999"
                value={pointInput}
                onChange={(e) => setPointInput(e.target.value)}
                placeholder="例: 100"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>

            <div>
              <label
                htmlFor="memo"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                メモ（任意）
              </label>
              <input
                id="memo"
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="例: よく頑張りました"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !pointInput}
              className="w-full bg-blue-600 text-white rounded-xl py-3 text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? "付与中..." : "ポイントを付与する"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
