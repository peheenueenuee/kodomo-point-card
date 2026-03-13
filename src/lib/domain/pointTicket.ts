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

export type PointTicketWithId = {
  id: string;
  title: string;
  pointAmount: number;
  dailyIssueLimitPerCard: number | null;
  totalIssueLimitPerCard: number | null;
  issuedCount: number;
  isActive: boolean;
};

export type PointTicketInput = {
  title: string;
  pointAmount: number;
  dailyIssueLimitPerCard: number | null;
  totalIssueLimitPerCard: number | null;
};

export async function createPointTicket(
  cardId: string,
  input: PointTicketInput
): Promise<string> {
  const ticketId = crypto.randomUUID();
  const ticketRef = doc(db, `pointCards/${cardId}/pointTickets`, ticketId);

  await setDoc(ticketRef, {
    ...input,
    issuedCount: 0,
    isActive: true,
    createdAt: serverTimestamp(),
  });

  return ticketId;
}

export async function updatePointTicket(
  cardId: string,
  ticketId: string,
  input: Partial<PointTicketInput & { isActive: boolean }>
): Promise<void> {
  const ticketRef = doc(db, `pointCards/${cardId}/pointTickets`, ticketId);
  await updateDoc(ticketRef, {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

export async function getPointTickets(
  cardId: string
): Promise<PointTicketWithId[]> {
  const ticketsRef = collection(db, `pointCards/${cardId}/pointTickets`);
  const q = query(ticketsRef, orderBy("createdAt", "desc"));
  const snap = await getDocs(q);

  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<PointTicketWithId, "id">),
  }));
}
