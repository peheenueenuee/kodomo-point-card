"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { createRedemptionRequest } from "@/lib/domain/redemption";

type BenefitData = {
  title: string;
  requiredPoints: number;
  description?: string;
};

export default function RedeemPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const benefitId = params.benefitId as string;
  const cardId = searchParams.get("cardId");
  const childId = searchParams.get("childId");

  const [benefit, setBenefit] = useState<BenefitData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!cardId || !benefitId) { setLoading(false); return; }
    getDoc(doc(db, `pointCards/${cardId}/benefits`, benefitId)).then((snap) => {
      if (snap.exists()) setBenefit(snap.data() as BenefitData);
      setLoading(false);
    });
  }, [cardId, benefitId]);

  async function handleRedeem() {
    if (!cardId || !childId || !benefit) return;
    setSubmitting(true);
    try {
      await createRedemptionRequest({
        childId,
        cardId,
        benefitId,
        benefitName: benefit.title,
        pointCost: benefit.requiredPoints,
      });
      setDone(true);
      setTimeout(() => router.push("/child"), 2000);
    } catch (err) {
      console.error(err);
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-50">
        <div className="text-gray-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-blue-50 gap-4">
        <p className="text-6xl">🎁</p>
        <p className="text-xl font-bold text-blue-800">申請しました！</p>
        <p className="text-sm text-gray-500">スタッフが承認するまでお待ちください</p>
      </div>
    );
  }

  if (!benefit) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-50">
        <p className="text-gray-500">特典が見つかりません</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-50 pb-8">
      <div className="bg-white border-b px-4 py-3 flex items-center gap-3">
        <Link href="/child/benefits" className="text-gray-400 hover:text-gray-600">←</Link>
        <h1 className="text-lg font-bold text-blue-800">交換申請</h1>
      </div>

      <div className="max-w-sm mx-auto p-4 space-y-4">
        <div className="bg-white rounded-2xl border p-5 text-center">
          <p className="text-4xl mb-3">🎁</p>
          <p className="text-xl font-bold text-gray-900 mb-1">{benefit.title}</p>
          {benefit.description && (
            <p className="text-sm text-gray-500 mb-3">{benefit.description}</p>
          )}
          <p className="text-2xl font-bold text-blue-600">
            {benefit.requiredPoints.toLocaleString()}pt
          </p>
        </div>

        <button
          onClick={handleRedeem}
          disabled={submitting}
          className="w-full bg-blue-500 text-white font-bold py-3 rounded-xl hover:bg-blue-600 disabled:opacity-50 text-lg"
        >
          {submitting ? "申請中..." : "交換申請する"}
        </button>

        <Link
          href="/child/benefits"
          className="block text-center text-sm text-gray-400 hover:underline"
        >
          キャンセル
        </Link>
      </div>
    </div>
  );
}
