"use client";

import { useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { createBenefit } from "@/lib/domain/benefit";

export default function NewBenefitPage() {
  const { loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const router = useRouter();
  const cardId = params.cardId as string;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requiredPoints, setRequiredPoints] = useState("100");
  const [limitPerChild, setLimitPerChild] = useState("");
  const [limitPerDay, setLimitPerDay] = useState("");
  const [limitPerMonth, setLimitPerMonth] = useState("");
  const [totalLimit, setTotalLimit] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const points = parseInt(requiredPoints, 10);
    if (!title.trim()) {
      setError("特典名を入力してください");
      return;
    }
    if (!points || points < 1) {
      setError("必要ポイントは1以上の整数で入力してください");
      return;
    }

    setSubmitting(true);
    try {
      await createBenefit(cardId, {
        title: title.trim(),
        description: description.trim(),
        requiredPoints: points,
        limitPerChild: limitPerChild ? parseInt(limitPerChild, 10) : null,
        limitPerChildPerDay: limitPerDay ? parseInt(limitPerDay, 10) : null,
        limitPerChildPerMonth: limitPerMonth
          ? parseInt(limitPerMonth, 10)
          : null,
        totalLimit: totalLimit ? parseInt(totalLimit, 10) : null,
      });
      router.push(`/staff/cards/${cardId}/benefits`);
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
            href={`/staff/cards/${cardId}/benefits`}
            className="text-gray-400 hover:text-gray-600"
          >
            ←
          </Link>
          <h1 className="text-xl font-bold text-gray-900">特典を追加</h1>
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
              特典名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例: アイスクリーム"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              説明（任意）
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="例: 1個プレゼント"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              必要ポイント <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              value={requiredPoints}
              onChange={(e) => setRequiredPoints(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "1人あたり上限", value: limitPerChild, onChange: setLimitPerChild },
              { label: "1日あたり上限", value: limitPerDay, onChange: setLimitPerDay },
              { label: "月あたり上限", value: limitPerMonth, onChange: setLimitPerMonth },
              { label: "総発行上限", value: totalLimit, onChange: setTotalLimit },
            ].map(({ label, value, onChange }) => (
              <div key={label}>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {label}（空=無制限）
                </label>
                <input
                  type="number"
                  min="1"
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder="無制限"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting || !title.trim()}
            className="w-full bg-blue-600 text-white rounded-xl py-3 text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? "作成中..." : "追加する"}
          </button>
        </form>
      </div>
    </div>
  );
}
