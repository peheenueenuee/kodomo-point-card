import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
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

export type ChildLoginTokenData = {
  childId: string;
  issuedBy: string;
  expiresAt: Date;
  used: boolean;
  createdAt: Date;
};

export async function verifyChildLoginToken(
  tokenId: string
): Promise<ChildLoginTokenData | null> {
  const tokenRef = doc(db, "childLoginTokens", tokenId);
  const snap = await getDoc(tokenRef);

  if (!snap.exists()) return null;

  const data = snap.data() as ChildLoginTokenData;

  if (data.used) return null;
  if (data.expiresAt <= new Date()) return null;

  await updateDoc(tokenRef, { used: true });

  return data;
}

export function buildChildLoginUrl(tokenId: string, origin?: string): string {
  const path = `/child-login?token=${tokenId}`;
  return origin ? `${origin}${path}` : path;
}
