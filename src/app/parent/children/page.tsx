"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { getChildrenWithBalance, ChildWithBalance } from "@/lib/domain/child";

export default function ChildrenListPage() {
  const { user, loading } = useAuthRedirect({ requireAuth: true });
  const [children, setChildren] = useState<ChildWithBalance[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getChildrenWithBalance(user.uid)
      .then(setChildren)
      .finally(() => setDataLoading(false));
  }, [user]);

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
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="text-gray-400 hover:text-gray-600">
              ←
            </Link>
            <h1 className="text-xl font-bold text-gray-900">子供一覧</h1>
          </div>
          <Link
            href="/parent/children/new"
            className="bg-blue-600 text-white text-sm px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
          >
            ＋ 追加
          </Link>
        </div>

        {children.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">👧</p>
            <p className="text-gray-500 text-sm mb-4">
              まだ子供が登録されていません
            </p>
            <Link
              href="/parent/children/new"
              className="text-blue-600 text-sm hover:underline"
            >
              最初の子供を追加する →
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {children.map((child) => (
              <li key={child.id}>
                <Link
                  href={`/parent/children/${child.id}`}
                  className="flex items-center justify-between p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">👧</span>
                    <span className="font-medium text-gray-900">
                      {child.displayName}
                    </span>
                  </div>
                  <div className="text-right">
                    {child.pointBalance !== null ? (
                      <span className="text-lg font-bold text-blue-600">
                        {child.pointBalance.toLocaleString()}pt
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">
                        カードなし
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
