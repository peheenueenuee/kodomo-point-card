// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockAddDoc = jest.fn();
const mockGetDocs = jest.fn();
const mockUpdateDoc = jest.fn();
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
  getDocs: (...args: unknown[]) => mockGetDocs(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  query: (...args: unknown[]) => mockQueryFn(...args),
  where: (...args: unknown[]) => mockWhere(...args),
  orderBy: (...args: unknown[]) => mockOrderBy(...args),
  serverTimestamp: () => mockServerTimestamp(),
  increment: (n: number) => mockIncrement(n),
}));

import { createRedemptionRequest, getRedemptionRequests, approveRedemptionRequest, rejectRedemptionRequest, cancelRedemptionRequest } from "@/lib/domain/redemption";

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

// ─── approveRedemptionRequest ──────────────────────────────────────────────────

describe("approveRedemptionRequest", () => {
  test("status を approved に更新し membership のポイントを減算する", async () => {
    mockUpdateDoc.mockResolvedValue(undefined);

    await approveRedemptionRequest({
      requestId: "req-001",
      cardId: "card-001",
      childId: "child-1",
      pointCost: 50,
    });

    expect(mockUpdateDoc).toHaveBeenCalledTimes(2);
    // 1回目: redemptionRequest の status 更新
    const [, reqData] = mockUpdateDoc.mock.calls[0];
    expect(reqData).toMatchObject({ status: "approved" });
    // 2回目: membership のポイント減算
    const [, membershipData] = mockUpdateDoc.mock.calls[1];
    expect(membershipData).toMatchObject({ pointBalance: { _type: "increment", n: -50 } });
  });
});

// ─── rejectRedemptionRequest ───────────────────────────────────────────────────

describe("rejectRedemptionRequest", () => {
  test("status を rejected に更新する", async () => {
    mockUpdateDoc.mockResolvedValueOnce(undefined);

    await rejectRedemptionRequest("req-001");

    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
    const [, reqData] = mockUpdateDoc.mock.calls[0];
    expect(reqData).toMatchObject({ status: "rejected" });
  });
});

// ─── cancelRedemptionRequest ───────────────────────────────────────────────────

describe("cancelRedemptionRequest", () => {
  test("status を cancelled に更新する", async () => {
    mockUpdateDoc.mockResolvedValueOnce(undefined);

    await cancelRedemptionRequest("req-001");

    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
    const [, reqData] = mockUpdateDoc.mock.calls[0];
    expect(reqData).toMatchObject({ status: "cancelled" });
  });
});
