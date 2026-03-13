// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockGetDocs = jest.fn();
const mockGetDoc = jest.fn();
const mockSetDoc = jest.fn();
const mockUpdateDoc = jest.fn();
const mockCollectionFn = jest.fn(() => ({ _path: "mock-col" }));
const mockDocFn = jest.fn(() => ({ _path: "mock-ref" }));
const mockQueryFn = jest.fn((...args: unknown[]) => ({ _type: "query", args }));
const mockOrderBy = jest.fn(() => ({ _type: "orderBy" }));
const mockServerTimestamp = jest.fn(() => ({ _type: "ServerTimestamp" }));

jest.mock("firebase/firestore", () => ({
  collection: (...args: unknown[]) => mockCollectionFn(...args),
  doc: (...args: unknown[]) => mockDocFn(...args),
  query: (...args: unknown[]) => mockQueryFn(...args),
  getDocs: (...args: unknown[]) => mockGetDocs(...args),
  getDoc: (...args: unknown[]) => mockGetDoc(...args),
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  orderBy: (...args: unknown[]) => mockOrderBy(...args),
  serverTimestamp: () => mockServerTimestamp(),
}));

import { getMemberships, issueCard, getMembershipsByChild, switchActiveCard } from "@/lib/domain/membership";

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

// ─── issueCard ────────────────────────────────────────────────────────────────

describe("issueCard", () => {
  test("membership を作成し、activeCardId が未設定なら設定する", async () => {
    mockSetDoc.mockResolvedValueOnce(undefined);
    // 子供ドキュメント（activeCardId なし）
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ displayName: "太郎", activeCardId: null }),
    });
    mockUpdateDoc.mockResolvedValueOnce(undefined);

    await issueCard("card-001", "child-1");

    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    const [, membershipData] = mockSetDoc.mock.calls[0];
    expect(membershipData).toMatchObject({
      childId: "child-1",
      cardId: "card-001",
      pointBalance: 0,
      isActive: true,
    });
    // activeCardId を自動セット
    expect(mockUpdateDoc).toHaveBeenCalledWith(
      expect.anything(),
      { activeCardId: "card-001", updatedAt: expect.anything() }
    );
  });

  test("activeCardId がすでに設定されている場合は上書きしない", async () => {
    mockSetDoc.mockResolvedValueOnce(undefined);
    // 子供ドキュメント（activeCardId あり）
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ displayName: "太郎", activeCardId: "card-existing" }),
    });

    await issueCard("card-001", "child-1");

    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });
});

// ─── getMembershipsByChild ─────────────────────────────────────────────────────

describe("getMembershipsByChild", () => {
  test("子供が参加している membership 一覧とカード名を返す", async () => {
    // card-001 の membership
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ childId: "child-1", cardId: "card-001", pointBalance: 50, isActive: true }),
    });
    // card-001 のカード情報
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ name: "スタンプカードA" }),
    });

    const memberships = await getMembershipsByChild("child-1", ["card-001"]);

    expect(memberships).toHaveLength(1);
    expect(memberships[0]).toMatchObject({
      cardId: "card-001",
      cardName: "スタンプカードA",
      pointBalance: 50,
      isActive: true,
    });
  });

  test("参加カードがない場合は空配列を返す", async () => {
    const result = await getMembershipsByChild("child-1", []);
    expect(result).toEqual([]);
  });
});

// ─── switchActiveCard ──────────────────────────────────────────────────────────

describe("switchActiveCard", () => {
  test("activeCardId を更新する", async () => {
    mockUpdateDoc.mockResolvedValueOnce(undefined);

    await switchActiveCard("child-1", "card-002");

    expect(mockUpdateDoc).toHaveBeenCalledWith(
      expect.anything(),
      { activeCardId: "card-002", updatedAt: expect.anything() }
    );
  });
});
