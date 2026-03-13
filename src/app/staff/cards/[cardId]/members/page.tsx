"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { getMemberships, MembershipWithChild } from "@/lib/domain/membership";

export default function MembersPage() {
  const { loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const cardId = params.cardId as string;
  const [members, setMembers] = useState<MembershipWithChild[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!cardId) return;
    getMemberships(cardId)
      .then(setMembers)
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
        <div className="flex items-center gap-3 mb-6">
          <Link
            href={`/staff/cards/${cardId}`}
            className="text-gray-400 hover:text-gray-600"
          >
            ←
          </Link>
          <h1 className="text-xl font-bold text-gray-900">メンバー一覧</h1>
        </div>

        {members.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">👥</p>
            <p className="text-gray-500 text-sm">
              まだメンバーがいません
            </p>
            <p className="text-xs text-gray-400 mt-2">
              保護者がカードを発行するとここに表示されます
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {members.map((member) => (
              <li
                key={member.id}
                className="flex items-center justify-between p-4 bg-white rounded-xl border"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">👧</span>
                  <div>
                    <p className="font-medium text-gray-900">{member.childName}</p>
                    <p className="text-xs text-gray-400">
                      {member.isActive ? "有効" : "停止中"}
                    </p>
                  </div>
                </div>
                <span className="text-lg font-bold text-blue-600">
                  {member.pointBalance.toLocaleString()}pt
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
