"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { getRedemptionRequestsByCard, RedemptionRequest } from "@/lib/domain/redemption";
import { getDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

type RequestWithChild = RedemptionRequest & { childName: string };

const STATUS_ORDER = ["pending", "approved", "rejected", "cancelled"];
const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "申請中", color: "text-yellow-600 bg-yellow-50 border-yellow-200" },
  approved: { label: "承認済み", color: "text-green-600 bg-green-50 border-green-200" },
  rejected: { label: "却下", color: "text-red-500 bg-red-50 border-red-200" },
  cancelled: { label: "キャンセル", color: "text-gray-400 bg-gray-50 border-gray-200" },
};

export default function RedemptionsPage() {
  const { loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const cardId = params.cardId as string;
  const [requests, setRequests] = useState<RequestWithChild[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!cardId) return;
    async function load() {
      const rawRequests = await getRedemptionRequestsByCard(cardId);
      const withNames = await Promise.all(
        rawRequests.map(async (req) => {
          const childSnap = await getDoc(doc(db, "children", req.childId));
          const childName = childSnap.exists()
            ? (childSnap.data().displayName as string)
            : "不明";
          return { ...req, childName };
        })
      );
      // pending 優先でソート
      withNames.sort((a, b) =>
        STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)
      );
      setRequests(withNames);
      setDataLoading(false);
    }
    load();
  }, [cardId]);

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  const pendingCount = requests.filter((r) => r.status === "pending").length;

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
          <h1 className="text-xl font-bold text-gray-900">交換申請</h1>
          {pendingCount > 0 && (
            <span className="ml-auto text-xs font-medium text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded-full">
              {pendingCount}件申請中
            </span>
          )}
        </div>

        {requests.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">🎁</p>
            <p className="text-gray-500 text-sm">申請はありません</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {requests.map((req) => {
              const status = STATUS_LABELS[req.status] ?? { label: req.status, color: "text-gray-500 bg-gray-50 border-gray-200" };
              return (
                <li key={req.id} className="bg-white rounded-xl border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{req.benefitName}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{req.childName}</p>
                      <p className="text-sm font-bold text-blue-600 mt-1">
                        {req.pointCost.toLocaleString()}pt
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full border ${status.color}`}>
                        {status.label}
                      </span>
                      {req.status === "pending" && (
                        <Link
                          href={`/staff/cards/${cardId}/redemptions/${req.id}`}
                          className="text-xs text-blue-500 hover:underline"
                        >
                          処理する →
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
