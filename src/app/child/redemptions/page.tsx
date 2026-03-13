"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getRedemptionRequests, cancelRedemptionRequest, RedemptionRequest } from "@/lib/domain/redemption";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: "申請中", color: "text-yellow-600 bg-yellow-50" },
  approved: { label: "承認済み", color: "text-green-600 bg-green-50" },
  rejected: { label: "却下", color: "text-red-500 bg-red-50" },
  cancelled: { label: "キャンセル", color: "text-gray-400 bg-gray-50" },
};

export default function RedemptionsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<RedemptionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/child-session");
      if (!res.ok) { router.replace("/child-login/expired"); return; }
      const { childId } = await res.json() as { childId: string };

      const reqs = await getRedemptionRequests(childId);
      setRequests(reqs);
      setLoading(false);
    }
    load();
  }, [router]);

  async function handleCancel(requestId: string) {
    setCancelling(requestId);
    try {
      await cancelRedemptionRequest(requestId);
      setRequests((prev) => prev.map((r) => r.id === requestId ? { ...r, status: "cancelled" as const } : r));
    } catch (err) {
      console.error(err);
    } finally {
      setCancelling(null);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-50">
        <div className="text-gray-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-50 pb-8">
      <div className="bg-white border-b px-4 py-3 flex items-center gap-3">
        <Link href="/child" className="text-gray-400 hover:text-gray-600">←</Link>
        <h1 className="text-lg font-bold text-blue-800">交換申請履歴</h1>
      </div>

      <div className="max-w-sm mx-auto p-4 space-y-3">
        {requests.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">🎁</p>
            <p className="text-gray-500 text-sm">申請履歴がありません</p>
            <Link href="/child/benefits" className="inline-block mt-4 text-sm text-blue-500 hover:underline">
              特典を見る →
            </Link>
          </div>
        ) : (
          requests.map((req) => {
            const status = STATUS_LABELS[req.status] ?? { label: req.status, color: "text-gray-500 bg-gray-50" };
            return (
              <div key={req.id} className="bg-white rounded-xl border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{req.benefitName}</p>
                    <p className="text-sm text-blue-600 mt-0.5">{req.pointCost.toLocaleString()}pt</p>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${status.color}`}>
                    {status.label}
                  </span>
                </div>
                {req.status === "pending" && (
                  <button
                    onClick={() => handleCancel(req.id)}
                    disabled={cancelling !== null}
                    className="mt-2 text-xs text-gray-400 hover:text-red-400 disabled:opacity-50"
                  >
                    {cancelling === req.id ? "キャンセル中..." : "キャンセルする"}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
