// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockAddDoc = jest.fn();
const mockGetDocs = jest.fn();
const mockCollectionFn = jest.fn(() => ({ _path: "mock-col" }));
const mockDocFn = jest.fn(() => ({ _path: "mock-ref" }));
const mockQueryFn = jest.fn((...args: unknown[]) => ({ _type: "query", args }));
const mockWhere = jest.fn(() => ({ _type: "where" }));
const mockOrderBy = jest.fn(() => ({ _type: "orderBy" }));
const mockServerTimestamp = jest.fn(() => ({ _type: "ServerTimestamp" }));

jest.mock("firebase/firestore", () => ({
  collection: (...args: unknown[]) => mockCollectionFn(...args),
  doc: (...args: unknown[]) => mockDocFn(...args),
  addDoc: (...args: unknown[]) => mockAddDoc(...args),
  getDocs: (...args: unknown[]) => mockGetDocs(...args),
  query: (...args: unknown[]) => mockQueryFn(...args),
  where: (...args: unknown[]) => mockWhere(...args),
  orderBy: (...args: unknown[]) => mockOrderBy(...args),
  serverTimestamp: () => mockServerTimestamp(),
}));

import { createRedemptionRequest, getRedemptionRequests } from "@/lib/domain/redemption";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("createRedemptionRequest", () => {
  test("status=pending で申請を作成する", async () => {
    mockAddDoc.mockResolvedValueOnce({ id: "req-001" });

    const id = await createRedemptionRequest({
      childId: "child-1",
      cardId: "card-001",
      benefitId: "benefit-001",
      benefitName: "ジュース1本",
      pointCost: 50,
    });

    expect(id).toBe("req-001");
    expect(mockAddDoc).toHaveBeenCalledTimes(1);
    const [, reqData] = mockAddDoc.mock.calls[0];
    expect(reqData).toMatchObject({
      childId: "child-1",
      cardId: "card-001",
      benefitId: "benefit-001",
      benefitName: "ジュース1本",
      pointCost: 50,
      status: "pending",
    });
  });
});

describe("getRedemptionRequests", () => {
  test("子供の交換申請一覧を返す", async () => {
    mockGetDocs.mockResolvedValueOnce({
      docs: [
        {
          id: "req-001",
          data: () => ({
            childId: "child-1",
            cardId: "card-001",
            benefitId: "benefit-001",
            benefitName: "ジュース1本",
            pointCost: 50,
            status: "pending",
          }),
        },
      ],
    });

    const requests = await getRedemptionRequests("child-1");
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({
      id: "req-001",
      status: "pending",
      benefitName: "ジュース1本",
    });
  });
});
