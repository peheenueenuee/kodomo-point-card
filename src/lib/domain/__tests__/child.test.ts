// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockSetDoc = jest.fn();
const mockUpdateDoc = jest.fn();
const mockGetDoc = jest.fn();
const mockDocFn = jest.fn(() => ({ _path: "mock-ref" }));
const mockServerTimestamp = jest.fn(() => ({ _type: "ServerTimestamp" }));
const mockArrayUnion = jest.fn((...args: unknown[]) => ({ _type: "ArrayUnion", args }));

// crypto.randomUUID をモック
const mockUUID = "child-uuid-1234";
Object.defineProperty(globalThis, "crypto", {
  value: { randomUUID: jest.fn(() => mockUUID) },
  writable: true,
});

jest.mock("firebase/firestore", () => ({
  doc: (...args: unknown[]) => mockDocFn(...args),
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  getDoc: (...args: unknown[]) => mockGetDoc(...args),
  serverTimestamp: () => mockServerTimestamp(),
  arrayUnion: (...args: unknown[]) => mockArrayUnion(...args),
}));

import {
  createChild,
  validateChildName,
  getChildrenByParent,
  getChildrenWithBalance,
} from "@/lib/domain/child";

beforeEach(() => {
  jest.clearAllMocks();
});

// ─── validateChildName ────────────────────────────────────────────────────────

describe("validateChildName", () => {
  test("正常な名前は null を返す", () => {
    expect(validateChildName("太郎")).toBeNull();
  });

  test("空文字はエラー", () => {
    expect(validateChildName("")).not.toBeNull();
  });

  test("スペースのみはエラー", () => {
    expect(validateChildName("   ")).not.toBeNull();
  });
});

// ─── createChild ──────────────────────────────────────────────────────────────

describe("createChild", () => {
  test("children ドキュメントを作成し、保護者の childIds に追加する", async () => {
    mockSetDoc.mockResolvedValueOnce(undefined);
    mockUpdateDoc.mockResolvedValueOnce(undefined);

    const childId = await createChild("太郎", "parent-alice");

    expect(childId).toBe(mockUUID);

    // setDoc が呼ばれていること
    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    const [, childData] = mockSetDoc.mock.calls[0];
    expect(childData).toMatchObject({
      displayName: "太郎",
      parentIds: ["parent-alice"],
      activeCardId: null,
      colorTheme: "default",
    });

    // updateDoc（arrayUnion）で保護者の childIds を更新していること
    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
    const [, updateData] = mockUpdateDoc.mock.calls[0];
    expect(updateData.childIds).toBeDefined();
  });

  test("setDoc が失敗した場合はエラーをスローする", async () => {
    mockSetDoc.mockRejectedValueOnce(new Error("Firestore error"));

    await expect(createChild("太郎", "parent-alice")).rejects.toThrow(
      "Firestore error"
    );
  });
});

// ─── getChildrenByParent ──────────────────────────────────────────────────────

describe("getChildrenByParent", () => {
  test("保護者の childIds に対応する子供リストを返す", async () => {
    // 保護者ドキュメント
    mockGetDoc
      .mockResolvedValueOnce({
        exists: () => true,
        data: () => ({ childIds: ["child-1", "child-2"] }),
      })
      // 子供ドキュメント x2
      .mockResolvedValueOnce({
        exists: () => true,
        id: "child-1",
        data: () => ({ displayName: "太郎", parentIds: ["parent-alice"] }),
      })
      .mockResolvedValueOnce({
        exists: () => true,
        id: "child-2",
        data: () => ({ displayName: "花子", parentIds: ["parent-alice"] }),
      });

    const children = await getChildrenByParent("parent-alice");

    expect(children).toHaveLength(2);
    expect(children[0]).toMatchObject({ id: "child-1", displayName: "太郎" });
    expect(children[1]).toMatchObject({ id: "child-2", displayName: "花子" });
  });

  test("childIds が空の場合は空配列を返す", async () => {
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ childIds: [] }),
    });

    const children = await getChildrenByParent("parent-alice");

    expect(children).toEqual([]);
  });
});

// ─── getChildrenWithBalance ───────────────────────────────────────────────────

describe("getChildrenWithBalance", () => {
  test("activeCardId がある子供はポイント残高を返す", async () => {
    // 保護者ドキュメント
    mockGetDoc
      .mockResolvedValueOnce({
        exists: () => true,
        data: () => ({ childIds: ["child-1"] }),
      })
      // 子供ドキュメント
      .mockResolvedValueOnce({
        exists: () => true,
        id: "child-1",
        data: () => ({
          displayName: "太郎",
          parentIds: ["parent-alice"],
          activeCardId: "card-001",
          colorTheme: "default",
        }),
      })
      // membership ドキュメント（cardId/memberships に childId で検索）
      .mockResolvedValueOnce({
        exists: () => true,
        data: () => ({ pointBalance: 150 }),
      });

    const result = await getChildrenWithBalance("parent-alice");

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      id: "child-1",
      displayName: "太郎",
      pointBalance: 150,
    });
  });

  test("activeCardId が null の子供は pointBalance=null を返す", async () => {
    mockGetDoc
      .mockResolvedValueOnce({
        exists: () => true,
        data: () => ({ childIds: ["child-1"] }),
      })
      .mockResolvedValueOnce({
        exists: () => true,
        id: "child-1",
        data: () => ({
          displayName: "太郎",
          parentIds: ["parent-alice"],
          activeCardId: null,
          colorTheme: "default",
        }),
      });

    const result = await getChildrenWithBalance("parent-alice");

    expect(result[0].pointBalance).toBeNull();
  });
});
