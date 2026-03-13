"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { getPointLogs, PointLogWithId } from "@/lib/domain/pointLog";
import { getDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

type ChildInfo = {
  displayName: string;
  activeCardId: string | null;
  membershipId?: string;
  pointBalance?: number;
};

const REASON_LABELS: Record<string, string> = {
  checkin: "チェックイン",
  ticket: "チケット",
  manual: "手動付与",
  redemption: "特典交換",
};

export default function ChildDetailPage() {
  const { user, loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const childId = params.childId as string;

  const [child, setChild] = useState<ChildInfo | null>(null);
  const [logs, setLogs] = useState<PointLogWithId[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!user || !childId) return;

    async function load() {
      const childSnap = await getDoc(doc(db, "children", childId));
      if (!childSnap.exists()) return;

      const childData = childSnap.data() as ChildInfo;
      const activeCardId = childData.activeCardId;

      if (!activeCardId) {
        setChild({ ...childData });
        setDataLoading(false);
        return;
      }

      // membership は childId をIDとして格納している規則
      const membershipSnap = await getDoc(
        doc(db, `pointCards/${activeCardId}/memberships`, childId)
      );

      if (membershipSnap.exists()) {
        const { pointBalance } = membershipSnap.data() as { pointBalance: number };
        setChild({ ...childData, membershipId: childId, pointBalance });

        const pointLogs = await getPointLogs(activeCardId, childId);
        setLogs(pointLogs);
      } else {
        setChild({ ...childData });
      }

      setDataLoading(false);
    }

    load();
  }, [user, childId]);

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  if (!child) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">子供が見つかりません</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* ヘッダー */}
      <div className="bg-white border-b px-4 py-3 flex items-center gap-3">
        <Link
          href="/parent/children"
          className="text-gray-400 hover:text-gray-600"
        >
          ←
        </Link>
        <h1 className="text-lg font-bold text-gray-900">{child.displayName}</h1>
      </div>

      <div className="max-w-sm mx-auto p-4 space-y-4">
        {/* ポイント残高カード */}
        <div className="bg-blue-600 text-white rounded-2xl p-5 text-center">
          <p className="text-sm opacity-80 mb-1">ポイント残高</p>
          {child.activeCardId ? (
            <p className="text-4xl font-bold">
              {(child.pointBalance ?? 0).toLocaleString()}
              <span className="text-lg ml-1">pt</span>
            </p>
          ) : (
            <p className="text-lg opacity-70">カードなし</p>
          )}
        </div>

        {/* アクション */}
        <div className="space-y-2">
          <Link
            href={`/parent/children/${childId}/give-point`}
            className="flex items-center gap-3 p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
          >
            <span className="text-2xl">🎯</span>
            <div>
              <p className="font-medium text-gray-900">手動ポイント付与</p>
              <p className="text-xs text-gray-500">ポイントを直接付与する</p>
            </div>
          </Link>
          <Link
            href={`/parent/children/${childId}/issue-card`}
            className="flex items-center gap-3 p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
          >
            <span className="text-2xl">💳</span>
            <div>
              <p className="font-medium text-gray-900">カード発行</p>
              <p className="text-xs text-gray-500">ポイントカードを発行する</p>
            </div>
          </Link>
          <Link
            href={`/parent/children/${childId}/switch-card`}
            className="flex items-center gap-3 p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
          >
            <span className="text-2xl">🔄</span>
            <div>
              <p className="font-medium text-gray-900">アクティブカード切り替え</p>
              <p className="text-xs text-gray-500">使用するカードを変更する</p>
            </div>
          </Link>
        </div>

        {/* ポイント履歴 */}
        <section>
          <h2 className="text-sm font-semibold text-gray-500 mb-3">
            ポイント履歴
          </h2>

          {logs.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-6">
              まだ履歴がありません
            </p>
          ) : (
            <ul className="space-y-2">
              {logs.map((log) => (
                <li
                  key={log.id}
                  className="flex items-center justify-between bg-white rounded-xl border px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {REASON_LABELS[log.reason] ?? log.reason}
                    </p>
                    {log.reasonDetail && (
                      <p className="text-xs text-gray-500">{log.reasonDetail}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-0.5">
                      {format(log.createdAt, "M/d HH:mm", { locale: ja })}
                    </p>
                  </div>
                  <span
                    className={`text-base font-bold ${
                      log.delta >= 0 ? "text-blue-600" : "text-red-500"
                    }`}
                  >
                    {log.delta >= 0 ? "+" : ""}
                    {log.delta}pt
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
