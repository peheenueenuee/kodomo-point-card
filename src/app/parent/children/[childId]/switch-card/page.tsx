"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { getMembershipsByChild, switchActiveCard, MembershipWithCard } from "@/lib/domain/membership";
import { getDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

type ChildInfo = {
  displayName: string;
  activeCardId: string | null;
  cardIds?: string[];
};

export default function SwitchCardPage() {
  const { loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const childId = params.childId as string;
  const router = useRouter();

  const [child, setChild] = useState<ChildInfo | null>(null);
  const [memberships, setMemberships] = useState<MembershipWithCard[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [switching, setSwitching] = useState<string | null>(null);

  useEffect(() => {
    if (!childId) return;
    async function load() {
      const childSnap = await getDoc(doc(db, "children", childId));
      if (!childSnap.exists()) {
        setDataLoading(false);
        return;
      }
      const childData = childSnap.data() as ChildInfo;
      setChild(childData);

      const cardIds: string[] = childData.cardIds ?? (childData.activeCardId ? [childData.activeCardId] : []);
      const mems = await getMembershipsByChild(childId, cardIds);
      setMemberships(mems);
      setDataLoading(false);
    }
    load();
  }, [childId]);

  async function handleSwitch(cardId: string) {
    setSwitching(cardId);
    try {
      await switchActiveCard(childId, cardId);
      router.push(`/parent/children/${childId}`);
    } catch (err) {
      console.error(err);
      setSwitching(null);
    }
  }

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
            href={`/parent/children/${childId}`}
            className="text-gray-400 hover:text-gray-600"
          >
            ←
          </Link>
          <h1 className="text-xl font-bold text-gray-900">アクティブカード切り替え</h1>
        </div>

        {memberships.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">💳</p>
            <p className="text-gray-500 text-sm">参加中のカードがありません</p>
            <Link
              href={`/parent/children/${childId}/issue-card`}
              className="inline-block mt-4 text-sm text-blue-500 hover:underline"
            >
              カードを発行する →
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {memberships.map((mem) => {
              const isActive = child?.activeCardId === mem.cardId;
              return (
                <li
                  key={mem.cardId}
                  className={`flex items-center justify-between p-4 bg-white rounded-xl border ${
                    isActive ? "border-blue-400" : ""
                  }`}
                >
                  <div>
                    <p className="font-medium text-gray-900">{mem.cardName}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {mem.pointBalance.toLocaleString()}pt
                    </p>
                  </div>
                  {isActive ? (
                    <span className="text-xs font-medium text-blue-500 bg-blue-50 px-2 py-1 rounded-full">
                      アクティブ
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSwitch(mem.cardId)}
                      disabled={switching !== null}
                      className="text-sm text-white bg-blue-500 hover:bg-blue-600 disabled:opacity-50 px-3 py-1 rounded-lg"
                    >
                      {switching === mem.cardId ? "切替中..." : "切り替える"}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
