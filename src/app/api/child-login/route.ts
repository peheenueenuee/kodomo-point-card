import { NextRequest, NextResponse } from "next/server";
import { verifyChildLoginToken } from "@/lib/domain/childLogin";
import { db } from "@/lib/firebase/client";
import { doc, getDoc } from "firebase/firestore";

export const runtime = "edge";

const SESSION_COOKIE_NAME = "child_session";
const SESSION_MAX_AGE = 7 * 24 * 60 * 60; // 1週間（秒）

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenId = searchParams.get("token");

  if (!tokenId) {
    return NextResponse.redirect(new URL("/child-login/expired", request.url));
  }

  let tokenData;
  try {
    tokenData = await verifyChildLoginToken(tokenId);
  } catch {
    return NextResponse.redirect(new URL("/child-login/expired", request.url));
  }

  if (!tokenData) {
    return NextResponse.redirect(new URL("/child-login/expired", request.url));
  }

  // 子供ドキュメントの存在確認
  const childSnap = await getDoc(doc(db, "children", tokenData.childId));
  if (!childSnap.exists()) {
    return NextResponse.redirect(new URL("/child-login/expired", request.url));
  }

  const response = NextResponse.redirect(new URL("/child", request.url));
  response.cookies.set(SESSION_COOKIE_NAME, tokenData.childId, {
    httpOnly: true,
    sameSite: "strict",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });

  return response;
}
