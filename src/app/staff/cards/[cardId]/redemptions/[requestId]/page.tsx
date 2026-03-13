"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { getDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { approveRedemptionRequest, rejectRedemptionRequest, RedemptionRequest } from "@/lib/domain/redemption";

type RequestWithChild = RedemptionRequest & { childName: string };

export default function RedemptionDetailPage() {
  const { loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const cardId = params.cardId as string;
  const requestId = params.requestId as string;
  const router = useRouter();

  const [request, setRequest] = useState<RequestWithChild | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [processing, setProcessing] = useState<"approve" | "reject" | null>(null);

  useEffect(() => {
    if (!requestId) return;
    async function load() {
      const reqSnap = await getDoc(doc(db, "redemptionRequests", requestId));
      if (!reqSnap.exists()) { setDataLoading(false); return; }
      const req = { id: reqSnap.id, ...reqSnap.data() } as RedemptionRequest;

      const childSnap = await getDoc(doc(db, "children", req.childId));
      const childName = childSnap.exists() ? (childSnap.data().displayName as string) : "不明";
      setRequest({ ...req, childName });
      setDataLoading(false);
    }
    load();
  }, [requestId]);

  async function handleApprove() {
    if (!request) return;
    setProcessing("approve");
    try {
      await approveRedemptionRequest({
        requestId,
        cardId,
        childId: request.childId,
        pointCost: request.pointCost,
      });
      router.push(`/staff/cards/${cardId}/redemptions`);
    } catch (err) {
      console.error(err);
      setProcessing(null);
    }
  }

  async function handleReject() {
    if (!request) return;
    setProcessing("reject");
    try {
      await rejectRedemptionRequest(requestId);
      router.push(`/staff/cards/${cardId}/redemptions`);
    } catch (err) {
      console.error(err);
      setProcessing(null);
    }
  }

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">申請が見つかりません</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-sm mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Link
            href={`/staff/cards/${cardId}/redemptions`}
            className="text-gray-400 hover:text-gray-600"
          >
            ←
          </Link>
          <h1 className="text-xl font-bold text-gray-900">交換申請の処理</h1>
        </div>

        <div className="bg-white rounded-xl border p-5 space-y-4 mb-6">
          <div>
            <p className="text-xs text-gray-500">特典名</p>
            <p className="font-medium text-gray-900 mt-0.5">{request.benefitName}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">申請者</p>
            <p className="font-medium text-gray-900 mt-0.5">{request.childName}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">消費ポイント</p>
            <p className="font-bold text-blue-600 mt-0.5">{request.pointCost.toLocaleString()}pt</p>
          </div>
        </div>

        {request.status !== "pending" ? (
          <p className="text-center text-gray-500 text-sm">
            この申請はすでに処理済みです（{request.status}）
          </p>
        ) : (
          <div className="space-y-3">
            <button
              onClick={handleApprove}
              disabled={processing !== null}
              className="w-full bg-green-500 text-white font-bold py-3 rounded-xl hover:bg-green-600 disabled:opacity-50"
            >
              {processing === "approve" ? "承認中..." : "承認する"}
            </button>
            <button
              onClick={handleReject}
              disabled={processing !== null}
              className="w-full bg-red-100 text-red-500 font-medium py-3 rounded-xl hover:bg-red-200 disabled:opacity-50"
            >
              {processing === "reject" ? "却下中..." : "却下する"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
