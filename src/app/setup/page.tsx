"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { updateUserRoles } from "@/lib/domain/user";
import { AuthGuard } from "@/components/AuthGuard";

function SetupContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [isParent, setIsParent] = useState(false);
  const [isStaff, setIsStaff] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!isParent && !isStaff) {
      setError("少なくとも1つ選択してください");
      return;
    }

    if (!user) return;

    setSubmitting(true);
    try {
      await updateUserRoles(user.uid, { isParent, isStaff });
      router.push("/dashboard");
    } catch {
      setError("保存に失敗しました。もう一度お試しください");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-center text-gray-900 mb-2">
          使い方を選んでください
        </h1>
        <p className="text-sm text-center text-gray-500 mb-8">
          両方選ぶこともできます
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="bg-red-50 border border-red-300 text-red-700 text-sm rounded-lg px-4 py-3"
            >
              {error}
            </div>
          )}

          <label className="flex items-start gap-4 p-4 border-2 rounded-xl cursor-pointer hover:border-blue-400 transition-colors data-[checked]:border-blue-500 data-[checked]:bg-blue-50">
            <input
              type="checkbox"
              checked={isParent}
              onChange={(e) => setIsParent(e.target.checked)}
              className="mt-0.5 w-5 h-5 accent-blue-600"
            />
            <div>
              <p className="font-medium text-gray-900">保護者として使う</p>
              <p className="text-sm text-gray-500 mt-1">
                子供アカウントを管理し、ポイント履歴を確認できます
              </p>
            </div>
          </label>

          <label className="flex items-start gap-4 p-4 border-2 rounded-xl cursor-pointer hover:border-blue-400 transition-colors">
            <input
              type="checkbox"
              checked={isStaff}
              onChange={(e) => setIsStaff(e.target.checked)}
              className="mt-0.5 w-5 h-5 accent-blue-600"
            />
            <div>
              <p className="font-medium text-gray-900">
                店舗・スタッフとして使う
              </p>
              <p className="text-sm text-gray-500 mt-1">
                ポイントカードを作成し、特典や交換申請を管理できます
              </p>
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting || (!isParent && !isStaff)}
            className="w-full bg-blue-600 text-white rounded-xl py-3 text-sm font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors mt-2"
          >
            {submitting ? "保存中..." : "はじめる"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function SetupPage() {
  return (
    <AuthGuard>
      <SetupContent />
    </AuthGuard>
  );
}
