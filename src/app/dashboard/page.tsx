"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { getUserDocument } from "@/lib/domain/user";
import { signOut } from "@/lib/domain/auth";

type UserRoles = {
  isParent: boolean;
  isStaff: boolean;
  displayName: string;
};

export default function DashboardPage() {
  const { user, loading } = useAuthRedirect({ requireAuth: true });
  const router = useRouter();
  const [roles, setRoles] = useState<UserRoles | null>(null);
  const [rolesLoading, setRolesLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getUserDocument(user.uid).then((doc) => {
      if (!doc) {
        router.replace("/setup");
        return;
      }
      if (!doc.isParent && !doc.isStaff) {
        router.replace("/setup");
        return;
      }
      setRoles({
        isParent: doc.isParent,
        isStaff: doc.isStaff,
        displayName: doc.displayName,
      });
      setRolesLoading(false);
    });
  }, [user, router]);

  async function handleSignOut() {
    await signOut();
    router.push("/login");
  }

  if (loading || rolesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  if (!user || !roles) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-900">
          ようこそ、{roles.displayName} さん
        </h1>
        <button
          onClick={handleSignOut}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ログアウト
        </button>
      </header>

      <main className="max-w-2xl mx-auto p-6 space-y-4">
        {roles.isParent && (
          <section>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              保護者メニュー
            </h2>
            <nav className="space-y-2">
              <a
                href="/parent/children"
                className="flex items-center gap-3 p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
              >
                <span className="text-2xl">👧</span>
                <div>
                  <p className="font-medium text-gray-900">子供一覧</p>
                  <p className="text-xs text-gray-500">ポイント残高・履歴を確認</p>
                </div>
              </a>
            </nav>
          </section>
        )}

        {roles.isStaff && (
          <section>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              店舗メニュー
            </h2>
            <nav className="space-y-2">
              <a
                href="/staff/cards"
                className="flex items-center gap-3 p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
              >
                <span className="text-2xl">🃏</span>
                <div>
                  <p className="font-medium text-gray-900">ポイントカード管理</p>
                  <p className="text-xs text-gray-500">カードの作成・編集</p>
                </div>
              </a>
              <a
                href="/staff/redemptions"
                className="flex items-center gap-3 p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
              >
                <span className="text-2xl">🎁</span>
                <div>
                  <p className="font-medium text-gray-900">交換申請一覧</p>
                  <p className="text-xs text-gray-500">承認・キャンセル処理</p>
                </div>
              </a>
            </nav>
          </section>
        )}
      </main>
    </div>
  );
}
