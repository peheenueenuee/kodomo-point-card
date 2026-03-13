import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "child_session";

// 子供向けページ（child_session クッキーでガード）
const CHILD_PATHS = ["/child"];

// 認証不要なパス（保護者/スタッフ側）
const PUBLIC_PATHS = [
  "/login",
  "/signup",
  "/child-login",
  "/api/child-login",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 子供ページのガード: child_session クッキー必須
  if (CHILD_PATHS.some((path) => pathname.startsWith(path))) {
    const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);
    if (!sessionCookie?.value) {
      return NextResponse.redirect(
        new URL("/child-login/expired", request.url)
      );
    }
    return NextResponse.next();
  }

  // 公開パスはそのまま通す
  if (PUBLIC_PATHS.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
