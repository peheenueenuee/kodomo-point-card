"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { PointCardWithId } from "@/lib/domain/pointCard";
import { getDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

export default function CardDetailPage() {
  const { loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const cardId = params.cardId as string;
  const [card, setCard] = useState<PointCardWithId | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!cardId) return;
    getDoc(doc(db, "pointCards", cardId)).then((snap) => {
      if (snap.exists()) {
        setCard({ id: snap.id, ...(snap.data() as Omit<PointCardWithId, "id">) });
      }
      setDataLoading(false);
    });
  }, [cardId]);

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  if (!card) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">カードが見つかりません</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/staff/cards" className="text-gray-400 hover:text-gray-600">
            ←
          </Link>
          <h1 className="text-lg font-bold text-gray-900">{card.title}</h1>
        </div>
        <Link
          href={`/staff/cards/${cardId}/edit`}
          className="text-sm text-blue-600 hover:underline"
        >
          編集
        </Link>
      </div>

      <div className="max-w-sm mx-auto p-4 space-y-4">
        {card.description && (
          <p className="text-sm text-gray-500">{card.description}</p>
        )}

        <nav className="space-y-3">
          <Link
            href={`/staff/cards/${cardId}/check-in-tasks`}
            className="flex items-center gap-3 p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
          >
            <span className="text-2xl">✅</span>
            <div>
              <p className="font-medium text-gray-900">チェックインタスク</p>
              <p className="text-xs text-gray-500">出席・食事などのタスク設定</p>
            </div>
          </Link>

          <Link
            href={`/staff/cards/${cardId}/tickets`}
            className="flex items-center gap-3 p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
          >
            <span className="text-2xl">🎫</span>
            <div>
              <p className="font-medium text-gray-900">ポイントチケット</p>
              <p className="text-xs text-gray-500">手動発行ポイントチケット管理</p>
            </div>
          </Link>

          <Link
            href={`/staff/cards/${cardId}/benefits`}
            className="flex items-center gap-3 p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
          >
            <span className="text-2xl">🎁</span>
            <div>
              <p className="font-medium text-gray-900">特典管理</p>
              <p className="text-xs text-gray-500">交換できる特典の設定</p>
            </div>
          </Link>

          <Link
            href={`/staff/cards/${cardId}/members`}
            className="flex items-center gap-3 p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
          >
            <span className="text-2xl">👥</span>
            <div>
              <p className="font-medium text-gray-900">メンバー一覧</p>
              <p className="text-xs text-gray-500">カード発行済みの子供</p>
            </div>
          </Link>

          <Link
            href={`/staff/cards/${cardId}/redemptions`}
            className="flex items-center gap-3 p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
          >
            <span className="text-2xl">🎁</span>
            <div>
              <p className="font-medium text-gray-900">交換申請</p>
              <p className="text-xs text-gray-500">特典交換の申請一覧・承認</p>
            </div>
          </Link>
        </nav>
      </div>
    </div>
  );
}
