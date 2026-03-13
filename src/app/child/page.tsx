import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getChildHome } from "@/lib/domain/childHome";

const SESSION_COOKIE_NAME = "child_session";

export default async function ChildHomePage() {
  const cookieStore = await cookies();
  const childId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!childId) {
    redirect("/child-login/expired");
  }

  const home = await getChildHome(childId);

  if (!home) {
    redirect("/child-login/expired");
  }

  return (
    <div className="min-h-screen bg-blue-50 pb-8">
      {/* ヘッダー */}
      <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <h1 className="text-lg font-bold text-blue-800">
          {home.childName}のカード
        </h1>
        <div className="flex items-center gap-2">
          <Link href="/child/redemptions" className="text-gray-400 hover:text-gray-600 text-xl">🎁</Link>
          <Link href="/child/settings" className="text-gray-400 hover:text-gray-600 text-xl">⚙️</Link>
        </div>
      </div>

      <div className="max-w-sm mx-auto p-4 space-y-4">
        {/* ポイント残高カード */}
        <div className="bg-blue-600 text-white rounded-2xl p-6 text-center shadow-xl ring-4 ring-blue-300/30">
          {home.activeCardId ? (
            <>
              <p className="text-sm opacity-80 mb-1">{home.cardName ?? "ポイントカード"}</p>
              <p className="text-5xl font-bold mb-1">
                {(home.pointBalance ?? 0).toLocaleString()}
              </p>
              <p className="text-lg opacity-80">ポイント</p>
            </>
          ) : (
            <>
              <p className="text-4xl mb-2">💳</p>
              <p className="text-lg opacity-80">カードがありません</p>
              <p className="text-sm opacity-60 mt-1">
                保護者にカード発行を依頼してください
              </p>
            </>
          )}
        </div>

        {/* アクションボタン群 */}
        {home.activeCardId && (
          <div className="grid grid-cols-3 gap-3">
            <Link
              href="/child/checkin"
              className="flex flex-col items-center justify-center p-4 bg-white rounded-xl border hover:border-blue-400 active:scale-95 transition-all duration-150"
            >
              <span className="text-3xl mb-1">✅</span>
              <span className="text-sm font-medium text-gray-800">チェックイン</span>
            </Link>
            <Link
              href="/child/benefits"
              className="flex flex-col items-center justify-center p-4 bg-white rounded-xl border hover:border-blue-400 active:scale-95 transition-all duration-150"
            >
              <span className="text-3xl mb-1">🎁</span>
              <span className="text-sm font-medium text-gray-800">特典</span>
            </Link>
            <Link
              href="/child/calendar"
              className="flex flex-col items-center justify-center p-4 bg-white rounded-xl border hover:border-blue-400 active:scale-95 transition-all duration-150"
            >
              <span className="text-3xl mb-1">📅</span>
              <span className="text-sm font-medium text-gray-800">出席</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
