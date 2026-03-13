// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockAddDoc = jest.fn();
const mockUpdateDoc = jest.fn();
const mockGetDocs = jest.fn();
const mockCollectionFn = jest.fn(() => ({ _path: "mock-col" }));
const mockDocFn = jest.fn(() => ({ _path: "mock-ref" }));
const mockQueryFn = jest.fn((...args: unknown[]) => ({ _type: "query", args }));
const mockWhere = jest.fn(() => ({ _type: "where" }));
const mockOrderBy = jest.fn(() => ({ _type: "orderBy" }));
const mockServerTimestamp = jest.fn(() => ({ _type: "ServerTimestamp" }));
const mockIncrement = jest.fn((n: number) => ({ _type: "increment", n }));
jest.mock("firebase/firestore", () => ({
  collection: (...args: unknown[]) => mockCollectionFn(...args),
  doc: (...args: unknown[]) => mockDocFn(...args),
  addDoc: (...args: unknown[]) => mockAddDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  getDocs: (...args: unknown[]) => mockGetDocs(...args),
  query: (...args: unknown[]) => mockQueryFn(...args),
  where: (...args: unknown[]) => mockWhere(...args),
  orderBy: (...args: unknown[]) => mockOrderBy(...args),
  serverTimestamp: () => mockServerTimestamp(),
  increment: (n: number) => mockIncrement(n),
  Timestamp: { fromDate: (d: Date) => ({ _type: "Timestamp", date: d }) },
}));

import { checkIn, getCheckInDates } from "@/lib/domain/checkIn";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("checkIn", () => {
  test("pointLog を作成し membership のポイントを加算する", async () => {
    mockAddDoc.mockResolvedValueOnce({ id: "log-001" });
    mockUpdateDoc.mockResolvedValueOnce(undefined);

    await checkIn({
      cardId: "card-001",
      childId: "child-1",
      checkInTaskId: "task-001",
      taskName: "通常チェックイン",
      pointAmount: 10,
    });

    // pointLog 作成
    expect(mockAddDoc).toHaveBeenCalledTimes(1);
    const [, logData] = mockAddDoc.mock.calls[0];
    expect(logData).toMatchObject({
      reason: "checkin",
      reasonDetail: "通常チェックイン",
      delta: 10,
      checkInTaskId: "task-001",
    });

    // membership のポイント加算
    expect(mockUpdateDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ pointBalance: { _type: "increment", n: 10 } })
    );
  });
});

// ─── getCheckInDates ───────────────────────────────────────────────────────────

describe("getCheckInDates", () => {
  test("指定月のチェックイン済み日付セットを返す", async () => {
    mockGetDocs.mockResolvedValueOnce({
      docs: [
        { data: () => ({ reason: "checkin", createdAt: { toDate: () => new Date(2026, 2, 5) } }) },
        { data: () => ({ reason: "checkin", createdAt: { toDate: () => new Date(2026, 2, 10) } }) },
        { data: () => ({ reason: "checkin", createdAt: { toDate: () => new Date(2026, 2, 10) } }) }, // 重複
      ],
    });

    const dates = await getCheckInDates("card-001", "child-1", 2026, 3);

    expect(dates).toContain("2026-03-05");
    expect(dates).toContain("2026-03-10");
    expect(dates).toHaveLength(2); // 重複は除く
  });

  test("チェックインがない月は空配列を返す", async () => {
    mockGetDocs.mockResolvedValueOnce({ docs: [] });
    const dates = await getCheckInDates("card-001", "child-1", 2026, 3);
    expect(dates).toEqual([]);
  });
});
