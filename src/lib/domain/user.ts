import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { UserDocument } from "@/types/firestore";

export async function createUserDocument(
  userId: string,
  displayName: string,
  email: string
): Promise<void> {
  const userRef = doc(db, "users", userId);
  await setDoc(userRef, {
    displayName,
    email,
    isParent: false,
    isStaff: false,
    childIds: [],
    managedCardIds: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateUserRoles(
  userId: string,
  roles: { isParent: boolean; isStaff: boolean }
): Promise<void> {
  const userRef = doc(db, "users", userId);
  await updateDoc(userRef, {
    ...roles,
    updatedAt: serverTimestamp(),
  });
}

export async function getUserDocument(
  userId: string
): Promise<Omit<UserDocument, "createdAt" | "updatedAt"> | null> {
  const userRef = doc(db, "users", userId);
  const snap = await getDoc(userRef);

  if (!snap.exists()) {
    return null;
  }

  return snap.data() as Omit<UserDocument, "createdAt" | "updatedAt">;
}
