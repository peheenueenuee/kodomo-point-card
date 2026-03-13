import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

const TOKEN_EXPIRY_MS = 10 * 60 * 1000; // 10 分

export async function issueChildLoginToken(
  childId: string,
  issuedBy: string
): Promise<string> {
  const tokenId = crypto.randomUUID();
  const tokenRef = doc(db, "childLoginTokens", tokenId);

  await setDoc(tokenRef, {
    childId,
    issuedBy,
    expiresAt: new Date(Date.now() + TOKEN_EXPIRY_MS),
    used: false,
    createdAt: serverTimestamp(),
  });

  return tokenId;
}

export function buildChildLoginUrl(tokenId: string, origin?: string): string {
  const path = `/child-login?token=${tokenId}`;
  return origin ? `${origin}${path}` : path;
}
