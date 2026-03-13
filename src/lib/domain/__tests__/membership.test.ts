// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockGetDocs = jest.fn();
const mockGetDoc = jest.fn();
const mockCollectionFn = jest.fn(() => ({ _path: "mock-col" }));
const mockDocFn = jest.fn(() => ({ _path: "mock-ref" }));
const mockQueryFn = jest.fn((...args: unknown[]) => ({ _type: "query", args }));
const mockOrderBy = jest.fn(() => ({ _type: "orderBy" }));

jest.mock("firebase/firestore", () => ({
  collection: (...args: unknown[]) => mockCollectionFn(...args),
  doc: (...args: unknown[]) => mockDocFn(...args),
  query: (...args: unknown[]) => mockQueryFn(...args),
  getDocs: (...args: unknown[]) => mockGetDocs(...args),
  getDoc: (...args: unknown[]) => mockGetDoc(...args),
  orderBy: (...args: unknown[]) => mockOrderBy(...args),
}));

import { getMemberships } from "@/lib/domain/membership";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("getMemberships", () => {
  test("membership 一覧と子供名を返す", async () => {
    mockGetDocs.mockResolvedValueOnce({
      docs: [
        {
          id: "child-1",
          data: () => ({
            childId: "child-1",
            cardId: "card-001",
            pointBalance: 100,
            isActive: true,
          }),
        },
      ],
    });
    // 子供ドキュメント
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ displayName: "太郎" }),
    });

    const memberships = await getMemberships("card-001");

    expect(memberships).toHaveLength(1);
    expect(memberships[0]).toMatchObject({
      id: "child-1",
      pointBalance: 100,
      childName: "太郎",
    });
  });

  test("メンバーがいない場合は空配列を返す", async () => {
    mockGetDocs.mockResolvedValueOnce({ docs: [] });
    const result = await getMemberships("card-001");
    expect(result).toEqual([]);
  });
});
