"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getChildHome } from "@/lib/domain/childHome";
import { getBenefits } from "@/lib/domain/benefit";

type Benefit = {
  id: string;
  name: string;
  pointCost: number;
  description?: string;
  stock?: number;
};

export default function ChildBenefitsPage() {
  const router = useRouter();
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const [pointBalance, setPointBalance] = useState<number | null>(null);
  const [cardId, setCardId] = useState<string | null>(null);
  const [childId, setChildId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/child-session");
      if (!res.ok) { router.replace("/child-login/expired"); return; }
      const { childId: cid } = await res.json() as { childId: string };
      setChildId(cid);

      const home = await getChildHome(cid);
      if (!home?.activeCardId) { setLoading(false); return; }
      setCardId(home.activeCardId);
      setPointBalance(home.pointBalance);

      const benefitList = await getBenefits(home.activeCardId);
      setBenefits(benefitList as Benefit[]);
      setLoading(false);
    }
    load();
  }, [router]);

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
        <h1 className="text-lg font-bold text-blue-800">特典</h1>
        {pointBalance !== null && (
          <span className="ml-auto text-sm font-medium text-blue-600">
            残高: {pointBalance.toLocaleString()}pt
          </span>
        )}
      </div>

      <div className="max-w-sm mx-auto p-4 space-y-3">
        {!cardId ? (
          <p className="text-center text-gray-500 text-sm py-12">カードがありません</p>
        ) : benefits.length === 0 ? (
          <p className="text-center text-gray-500 text-sm py-12">特典がありません</p>
        ) : (
          benefits.map((benefit) => {
            const canRedeem = pointBalance !== null && pointBalance >= benefit.pointCost;
            const outOfStock = benefit.stock !== undefined && benefit.stock <= 0;
            return (
              <div
                key={benefit.id}
                className={`bg-white rounded-xl border p-4 ${outOfStock ? "opacity-50" : ""}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{benefit.name}</p>
                    {benefit.description && (
                      <p className="text-xs text-gray-500 mt-1">{benefit.description}</p>
                    )}
                    <p className="text-sm font-bold text-blue-600 mt-2">
                      {benefit.pointCost.toLocaleString()}pt
                    </p>
                  </div>
                  <Link
                    href={`/child/benefits/${benefit.id}/redeem?cardId=${cardId}&childId=${childId}`}
                    className={`shrink-0 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      canRedeem && !outOfStock
                        ? "bg-blue-500 text-white hover:bg-blue-600"
                        : "bg-gray-200 text-gray-400 pointer-events-none"
                    }`}
                  >
                    {outOfStock ? "在庫なし" : "交換申請"}
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
