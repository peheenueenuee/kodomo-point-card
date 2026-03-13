"use client";

import { useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { createPointTicket } from "@/lib/domain/pointTicket";

export default function NewTicketPage() {
  const { loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const router = useRouter();
  const cardId = params.cardId as string;

  const [title, setTitle] = useState("");
  const [pointAmount, setPointAmount] = useState("10");
  const [dailyLimit, setDailyLimit] = useState("");
  const [totalLimit, setTotalLimit] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const points = parseInt(pointAmount, 10);
    if (!title.trim()) {
      setError("チケット名を入力してください");
      return;
    }
    if (!points || points < 1) {
      setError("ポイントは1以上の整数で入力してください");
      return;
    }

    setSubmitting(true);
    try {
      await createPointTicket(cardId, {
        title: title.trim(),
        pointAmount: points,
        dailyIssueLimitPerCard: dailyLimit ? parseInt(dailyLimit, 10) : null,
        totalIssueLimitPerCard: totalLimit ? parseInt(totalLimit, 10) : null,
      });
      router.push(`/staff/cards/${cardId}/tickets`);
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
            href={`/staff/cards/${cardId}/tickets`}
            className="text-gray-400 hover:text-gray-600"
          >
            ←
          </Link>
          <h1 className="text-xl font-bold text-gray-900">チケットを作成</h1>
        </div>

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
            <label className="block text-sm font-medium text-gray-700 mb-1">
              チケット名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例: おてつだいチケット"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              付与ポイント <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              value={pointAmount}
              onChange={(e) => setPointAmount(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                1日の上限（空=無制限）
              </label>
              <input
                type="number"
                min="1"
                value={dailyLimit}
                onChange={(e) => setDailyLimit(e.target.value)}
                placeholder="無制限"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                総発行上限（空=無制限）
              </label>
              <input
                type="number"
                min="1"
                value={totalLimit}
                onChange={(e) => setTotalLimit(e.target.value)}
                placeholder="無制限"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !title.trim()}
            className="w-full bg-blue-600 text-white rounded-xl py-3 text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? "作成中..." : "作成する"}
          </button>
        </form>
      </div>
    </div>
  );
}
