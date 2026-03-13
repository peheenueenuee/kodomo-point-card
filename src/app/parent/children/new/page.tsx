"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { createChild, validateChildName } from "@/lib/domain/child";

export default function NewChildPage() {
  const { user, loading } = useAuthRedirect({ requireAuth: true });
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const validationError = validateChildName(name);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!user) return;

    setSubmitting(true);
    try {
      await createChild(name.trim(), user.uid);
      router.push("/parent/children");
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
          <button
            onClick={() => router.back()}
            className="text-gray-400 hover:text-gray-600"
            aria-label="戻る"
          >
            ←
          </button>
          <h1 className="text-xl font-bold text-gray-900">子供を追加</h1>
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
            <label
              htmlFor="childName"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              名前
            </label>
            <input
              id="childName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例: 太郎"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !name.trim()}
            className="w-full bg-blue-600 text-white rounded-xl py-3 text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? "作成中..." : "追加する"}
          </button>
        </form>
      </div>
    </div>
  );
}
