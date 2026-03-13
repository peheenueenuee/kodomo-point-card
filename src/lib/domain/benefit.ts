import {
  doc,
  collection,
  setDoc,
  updateDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";

export type BenefitWithId = {
  id: string;
  title: string;
  description: string;
  requiredPoints: number;
  limitPerChild: number | null;
  limitPerChildPerDay: number | null;
  limitPerChildPerMonth: number | null;
  totalLimit: number | null;
  isActive: boolean;
};

export type BenefitInput = {
  title: string;
  description: string;
  requiredPoints: number;
  limitPerChild: number | null;
  limitPerChildPerDay: number | null;
  limitPerChildPerMonth: number | null;
  totalLimit: number | null;
};

export async function createBenefit(
  cardId: string,
  input: BenefitInput
): Promise<string> {
  const benefitId = crypto.randomUUID();
  const benefitRef = doc(db, `pointCards/${cardId}/benefits`, benefitId);

  await setDoc(benefitRef, {
    ...input,
    isActive: true,
    createdAt: serverTimestamp(),
  });

  return benefitId;
}

export async function updateBenefit(
  cardId: string,
  benefitId: string,
  input: Partial<BenefitInput & { isActive: boolean }>
): Promise<void> {
  const benefitRef = doc(db, `pointCards/${cardId}/benefits`, benefitId);
  await updateDoc(benefitRef, {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

export async function getBenefits(
  cardId: string
): Promise<BenefitWithId[]> {
  const benefitsRef = collection(db, `pointCards/${cardId}/benefits`);
  const q = query(benefitsRef, orderBy("createdAt", "desc"));
  const snap = await getDocs(q);

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<BenefitWithId, "id">),
  }));
}
