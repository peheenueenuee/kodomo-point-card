// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockGetDocs = jest.fn();
const mockQuery = jest.fn((...args: unknown[]) => ({ _type: "query", args }));
const mockCollection = jest.fn((...args: unknown[]) => ({ _path: args }));
const mockOrderBy = jest.fn(() => ({ _type: "orderBy" }));
const mockLimit = jest.fn(() => ({ _type: "limit" }));

jest.mock("firebase/firestore", () => ({
  collection: (...args: unknown[]) => mockCollection(...args),
  query: (...args: unknown[]) => mockQuery(...args),
  getDocs: (...args: unknown[]) => mockGetDocs(...args),
  orderBy: (...args: unknown[]) => mockOrderBy(...args),
  limit: (...args: unknown[]) => mockLimit(...args),
  doc: jest.fn(),
}));

import { getPointLogs } from "@/lib/domain/pointLog";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("getPointLogs", () => {
  test("ポイントログのリストを createdAt 降順で返す", async () => {
    const log1 = {
      delta: 10,
      reason: "checkin",
      reasonDetail: "出席",
      createdAt: { toDate: () => new Date("2024-01-02") },
    };
    const log2 = {
      delta: -50,
      reason: "redemption",
      reasonDetail: "アイスクリーム交換",
      createdAt: { toDate: () => new Date("2024-01-01") },
    };

    mockGetDocs.mockResolvedValueOnce({
      docs: [
        { id: "log-1", data: () => log1 },
        { id: "log-2", data: () => log2 },
      ],
    });

    const result = await getPointLogs("card-001", "membership-001");

    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ id: "log-1", delta: 10 });
    expect(result[1]).toMatchObject({ id: "log-2", delta: -50 });
    // orderBy と limit が呼ばれていること
    expect(mockOrderBy).toHaveBeenCalled();
    expect(mockLimit).toHaveBeenCalled();
  });

  test("ログがない場合は空配列を返す", async () => {
    mockGetDocs.mockResolvedValueOnce({ docs: [] });

    const result = await getPointLogs("card-001", "membership-001");

    expect(result).toEqual([]);
  });
});
