import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const SESSION_COOKIE_NAME = "child_session";

export default async function ChildHomePage() {
  const cookieStore = await cookies();
  const childId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!childId) {
    redirect("/child-login/expired");
  }

  return (
    <div className="min-h-screen bg-blue-50 p-6">
      <div className="max-w-sm mx-auto">
        <h1 className="text-2xl font-bold text-center text-blue-800 mb-6">
          ポイントカード
        </h1>
        <p className="text-gray-500 text-sm text-center">
          ※ カード表示は順次実装予定
        </p>
      </div>
    </div>
  );
}
