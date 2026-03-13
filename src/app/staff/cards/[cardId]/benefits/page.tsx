"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { getBenefits, BenefitWithId } from "@/lib/domain/benefit";

export default function BenefitsPage() {
  const { loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const cardId = params.cardId as string;
  const [benefits, setBenefits] = useState<BenefitWithId[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!cardId) return;
    getBenefits(cardId)
      .then(setBenefits)
      .finally(() => setDataLoading(false));
  }, [cardId]);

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
            <Link
              href={`/staff/cards/${cardId}`}
              className="text-gray-400 hover:text-gray-600"
            >
              ←
            </Link>
            <h1 className="text-xl font-bold text-gray-900">特典管理</h1>
          </div>
          <Link
            href={`/staff/cards/${cardId}/benefits/new`}
            className="bg-blue-600 text-white text-sm px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
          >
            ＋ 追加
          </Link>
        </div>

        {benefits.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">🎁</p>
            <p className="text-gray-500 text-sm mb-4">特典がまだありません</p>
            <Link
              href={`/staff/cards/${cardId}/benefits/new`}
              className="text-blue-600 text-sm hover:underline"
            >
              最初の特典を追加する →
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {benefits.map((benefit) => (
              <li key={benefit.id}>
                <Link
                  href={`/staff/cards/${cardId}/benefits/${benefit.id}/edit`}
                  className="flex items-center justify-between p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xl">🎁</span>
                      <p className="font-medium text-gray-900">{benefit.title}</p>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 ml-7">
                      {benefit.requiredPoints}pt 必要
                      {benefit.description && ` · ${benefit.description}`}
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      benefit.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {benefit.isActive ? "有効" : "無効"}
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
