"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { getPointCardsByOwner, PointCardWithId } from "@/lib/domain/pointCard";

export default function StaffCardsPage() {
  const { user, loading } = useAuthRedirect({ requireAuth: true });
  const [cards, setCards] = useState<PointCardWithId[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getPointCardsByOwner(user.uid)
      .then(setCards)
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
            <h1 className="text-xl font-bold text-gray-900">ポイントカード</h1>
          </div>
          <Link
            href="/staff/cards/new"
            className="bg-blue-600 text-white text-sm px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
          >
            ＋ 作成
          </Link>
        </div>

        {cards.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">🃏</p>
            <p className="text-gray-500 text-sm mb-4">
              まだカードがありません
            </p>
            <Link
              href="/staff/cards/new"
              className="text-blue-600 text-sm hover:underline"
            >
              最初のカードを作成する →
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {cards.map((card) => (
              <li key={card.id}>
                <Link
                  href={`/staff/cards/${card.id}`}
                  className="flex items-center justify-between p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🃏</span>
                    <div>
                      <p className="font-medium text-gray-900">{card.title}</p>
                      {card.description && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          {card.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      card.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {card.isActive ? "有効" : "無効"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
