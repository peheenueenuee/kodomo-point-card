import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const runtime = "edge";

const SESSION_COOKIE_NAME = "child_session";

export async function GET() {
  const cookieStore = await cookies();
  const childId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!childId) {
    return NextResponse.json({ error: "No session" }, { status: 401 });
  }

  return NextResponse.json({ childId });
}
