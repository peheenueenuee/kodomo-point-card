// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockGetDoc = jest.fn();
const mockDocFn = jest.fn(() => ({ _path: "mock-ref" }));

jest.mock("firebase/firestore", () => ({
  doc: (...args: unknown[]) => mockDocFn(...args),
  getDoc: (...args: unknown[]) => mockGetDoc(...args),
}));

import { getChildHome } from "@/lib/domain/childHome";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("getChildHome", () => {
  test("ポイント残高・カード名・子供名を返す", async () => {
    // 子供ドキュメント
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ displayName: "太郎", activeCardId: "card-001" }),
    });
    // membership ドキュメント
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ pointBalance: 120, isActive: true }),
    });
    // カードドキュメント
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ name: "スタンプカードA" }),
    });

    const result = await getChildHome("child-1");

    expect(result).toMatchObject({
      childName: "太郎",
      activeCardId: "card-001",
      cardName: "スタンプカードA",
      pointBalance: 120,
    });
  });

  test("activeCardId がない場合はカード情報なしで返す", async () => {
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ displayName: "花子", activeCardId: null }),
    });

    const result = await getChildHome("child-2");

    expect(result).toMatchObject({
      childName: "花子",
      activeCardId: null,
      cardName: null,
      pointBalance: null,
    });
  });

  test("子供が存在しない場合は null を返す", async () => {
    mockGetDoc.mockResolvedValueOnce({
      exists: () => false,
    });

    const result = await getChildHome("child-unknown");
    expect(result).toBeNull();
  });
});
