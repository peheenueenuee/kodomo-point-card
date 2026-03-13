import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Firebase Auth はクライアントサイドのため、ミドルウェアでは
// 静的アセットと API ルートを除外するだけにとどめる。
// 認証チェックは各ページの useAuth フック + AuthGuard コンポーネントで行う。
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
