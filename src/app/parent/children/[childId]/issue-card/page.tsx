"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { issueCard } from "@/lib/domain/membership";
import { ErrorMessage } from "@/components/ErrorMessage";

export default function IssueCardPage() {
  const { loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const childId = params.childId as string;
  const router = useRouter();
  const [cardId, setCardId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = cardId.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError(null);
    try {
      await issueCard(trimmed, childId);
      router.push(`/parent/children/${childId}`);
    } catch (err) {
      console.error(err);
      setError("カードの発行に失敗しました。カードIDを確認してください。");
    } finally {
      setSubmitting(false);
    }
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
          <h1 className="text-xl font-bold text-gray-900">カード発行</h1>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              カードID
            </label>
            <input
              type="text"
              value={cardId}
              onChange={(e) => setCardId(e.target.value)}
              placeholder="例: card-abc123"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              disabled={submitting}
            />
          </div>

          {error && <ErrorMessage message={error} />}

          <button
            type="submit"
            disabled={submitting || !cardId.trim()}
            className="w-full bg-blue-500 text-white font-medium py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "発行中..." : "カードを発行する"}
          </button>
        </form>
      </div>
    </div>
  );
}
