"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";

function ChildLoginContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  useEffect(() => {
    if (!token) {
      router.replace("/child-login/expired");
      return;
    }
    // API Route を経由してトークン検証 & クッキーセット
    router.replace(`/api/child-login?token=${token}`);
  }, [token, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="text-gray-400 text-sm">ログイン中...</div>
      </div>
    </div>
  );
}

export default function ChildLoginPage() {
  return (
    <Suspense>
      <ChildLoginContent />
    </Suspense>
  );
}
