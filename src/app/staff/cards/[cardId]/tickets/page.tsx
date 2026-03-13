"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { getPointTickets, PointTicketWithId } from "@/lib/domain/pointTicket";

export default function TicketsPage() {
  const { loading } = useAuthRedirect({ requireAuth: true });
  const params = useParams();
  const cardId = params.cardId as string;
  const [tickets, setTickets] = useState<PointTicketWithId[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!cardId) return;
    getPointTickets(cardId)
      .then(setTickets)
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
            <h1 className="text-xl font-bold text-gray-900">ポイントチケット</h1>
          </div>
          <Link
            href={`/staff/cards/${cardId}/tickets/new`}
            className="bg-blue-600 text-white text-sm px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
          >
            ＋ 作成
          </Link>
        </div>

        {tickets.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">🎫</p>
            <p className="text-gray-500 text-sm mb-4">チケットがまだありません</p>
            <Link
              href={`/staff/cards/${cardId}/tickets/new`}
              className="text-blue-600 text-sm hover:underline"
            >
              最初のチケットを作成する →
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {tickets.map((ticket) => (
              <li key={ticket.id}>
                <Link
                  href={`/staff/cards/${cardId}/tickets/${ticket.id}/edit`}
                  className="flex items-center justify-between p-4 bg-white rounded-xl border hover:border-blue-400 transition-colors"
                >
                  <div>
                    <p className="font-medium text-gray-900">{ticket.title}</p>
                    <p className="text-xs text-gray-500">
                      {ticket.pointAmount}pt
                      {ticket.dailyIssueLimitPerCard !== null &&
                        ` / 1日${ticket.dailyIssueLimitPerCard}枚`}
                      　発行済: {ticket.issuedCount}枚
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      ticket.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {ticket.isActive ? "有効" : "無効"}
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
