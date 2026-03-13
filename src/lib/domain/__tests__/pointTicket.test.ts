// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockSetDoc = jest.fn();
const mockUpdateDoc = jest.fn();
const mockGetDocs = jest.fn();
const mockDocFn = jest.fn(() => ({ _path: "mock-ref" }));
const mockCollectionFn = jest.fn(() => ({ _path: "mock-col" }));
const mockQueryFn = jest.fn((...args: unknown[]) => ({ _type: "query", args }));
const mockOrderBy = jest.fn(() => ({ _type: "orderBy" }));
const mockServerTimestamp = jest.fn(() => ({ _type: "ServerTimestamp" }));

const mockUUID = "ticket-uuid-1234";
Object.defineProperty(globalThis, "crypto", {
  value: { randomUUID: jest.fn(() => mockUUID) },
  writable: true,
});

jest.mock("firebase/firestore", () => ({
  doc: (...args: unknown[]) => mockDocFn(...args),
  collection: (...args: unknown[]) => mockCollectionFn(...args),
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  getDocs: (...args: unknown[]) => mockGetDocs(...args),
  query: (...args: unknown[]) => mockQueryFn(...args),
  orderBy: (...args: unknown[]) => mockOrderBy(...args),
  serverTimestamp: () => mockServerTimestamp(),
}));

import { createPointTicket, getPointTickets } from "@/lib/domain/pointTicket";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("createPointTicket", () => {
  test("setDoc でチケットを作成し ticketId を返す", async () => {
    mockSetDoc.mockResolvedValueOnce(undefined);

    const ticketId = await createPointTicket("card-001", {
      title: "おてつだいチケット",
      pointAmount: 20,
      dailyIssueLimitPerCard: 3,
      totalIssueLimitPerCard: null,
    });

    expect(ticketId).toBe(mockUUID);
    const [, data] = mockSetDoc.mock.calls[0];
    expect(data).toMatchObject({
      title: "おてつだいチケット",
      pointAmount: 20,
      dailyIssueLimitPerCard: 3,
      totalIssueLimitPerCard: null,
      issuedCount: 0,
      isActive: true,
    });
  });
});

describe("getPointTickets", () => {
  test("チケット一覧を返す", async () => {
    mockGetDocs.mockResolvedValueOnce({
      docs: [
        {
          id: "ticket-1",
          data: () => ({
            title: "チケットA",
            pointAmount: 10,
            isActive: true,
            issuedCount: 2,
          }),
        },
      ],
    });

    const tickets = await getPointTickets("card-001");

    expect(tickets).toHaveLength(1);
    expect(tickets[0]).toMatchObject({ id: "ticket-1", title: "チケットA" });
  });
});
