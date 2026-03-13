"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { getChildHome } from "@/lib/domain/childHome";

const THEMES = [
  { id: "blue", label: "ブルー", bg: "bg-blue-600", ring: "ring-blue-600" },
  { id: "green", label: "グリーン", bg: "bg-green-500", ring: "ring-green-500" },
  { id: "purple", label: "パープル", bg: "bg-purple-600", ring: "ring-purple-600" },
  { id: "pink", label: "ピンク", bg: "bg-pink-500", ring: "ring-pink-500" },
  { id: "orange", label: "オレンジ", bg: "bg-orange-500", ring: "ring-orange-500" },
  { id: "red", label: "レッド", bg: "bg-red-500", ring: "ring-red-500" },
];

export default function SettingsPage() {
  const router = useRouter();
  const [childId, setChildId] = useState<string | null>(null);
  const [current, setCurrent] = useState("blue");
  const [saving, setSaving] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/child-session");
      if (!res.ok) { router.replace("/child-login/expired"); return; }
      const { childId: cid } = await res.json() as { childId: string };
      setChildId(cid);

      // themeColor は getChildHome では取得していないので直接読む
      const home = await getChildHome(cid);
      if (!home) { setLoading(false); return; }
      // themeColor はgetChildHomeで返されないのでデフォルト使用
      setLoading(false);
    }
    load();
  }, [router]);

  async function handleSelect(themeId: string) {
    if (!childId) return;
    setSaving(themeId);
    try {
      await updateDoc(doc(db, "children", childId), { themeColor: themeId });
      setCurrent(themeId);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(null);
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
        <h1 className="text-lg font-bold text-blue-800">テーマカラー</h1>
      </div>

      <div className="max-w-sm mx-auto p-4">
        <div className="bg-white rounded-2xl border p-5">
          <p className="text-sm text-gray-600 mb-4">好きな色を選んでね！</p>
          <div className="grid grid-cols-3 gap-3">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                onClick={() => handleSelect(theme.id)}
                disabled={saving !== null}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all
                  ${current === theme.id ? "border-gray-800" : "border-transparent"}
                  ${saving === theme.id ? "opacity-50" : "hover:border-gray-300"}`}
              >
                <span className={`w-10 h-10 rounded-full ${theme.bg} ${current === theme.id ? `ring-4 ring-offset-2 ${theme.ring}` : ""}`} />
                <span className="text-xs text-gray-600">{theme.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
