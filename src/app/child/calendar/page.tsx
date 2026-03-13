"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getChildHome } from "@/lib/domain/childHome";
import { getCheckInDates } from "@/lib/domain/checkIn";

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

function buildCalendar(year: number, month: number) {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  return { firstDay, daysInMonth };
}

export default function CalendarPage() {
  const router = useRouter();
  const now = new Date();
  const [year] = useState(now.getFullYear());
  const [month] = useState(now.getMonth() + 1);
  const [checkinDates, setCheckinDates] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/child-session");
      if (!res.ok) { router.replace("/child-login/expired"); return; }
      const { childId } = await res.json() as { childId: string };

      const home = await getChildHome(childId);
      if (!home?.activeCardId) { setLoading(false); return; }

      const dates = await getCheckInDates(home.activeCardId, childId, year, month);
      setCheckinDates(new Set(dates));
      setLoading(false);
    }
    load();
  }, [router, year, month]);

  const { firstDay, daysInMonth } = buildCalendar(year, month);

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
        <h1 className="text-lg font-bold text-blue-800">
          {year}年{month}月の出席
        </h1>
      </div>

      <div className="max-w-sm mx-auto p-4">
        <div className="bg-white rounded-2xl border p-4">
          {/* 曜日ヘッダー */}
          <div className="grid grid-cols-7 mb-2">
            {WEEKDAYS.map((w) => (
              <div key={w} className={`text-center text-xs font-medium py-1 ${w === "日" ? "text-red-400" : w === "土" ? "text-blue-400" : "text-gray-500"}`}>
                {w}
              </div>
            ))}
          </div>

          {/* 日付グリッド */}
          <div className="grid grid-cols-7 gap-1">
            {/* 空白セル */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {/* 日付セル */}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
              const key = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const isCheckin = checkinDates.has(key);
              const isToday = day === now.getDate() && month === now.getMonth() + 1 && year === now.getFullYear();
              return (
                <div
                  key={day}
                  className={`aspect-square flex items-center justify-center rounded-full text-sm font-medium
                    ${isCheckin ? "bg-blue-500 text-white" : isToday ? "border-2 border-blue-400 text-blue-600" : "text-gray-700"}`}
                >
                  {day}
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
            <span className="w-4 h-4 rounded-full bg-blue-500 inline-block" />
            チェックイン済み（{checkinDates.size}日）
          </div>
        </div>
      </div>
    </div>
  );
}
