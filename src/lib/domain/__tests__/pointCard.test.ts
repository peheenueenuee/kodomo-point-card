// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockSetDoc = jest.fn();
const mockUpdateDoc = jest.fn();
const mockGetDocs = jest.fn();
const mockGetDoc = jest.fn();
const mockDocFn = jest.fn(() => ({ _path: "mock-ref" }));
const mockCollectionFn = jest.fn(() => ({ _path: "mock-col" }));
const mockQueryFn = jest.fn((...args: unknown[]) => ({ _type: "query", args }));
const mockWhere = jest.fn(() => ({ _type: "where" }));
const mockServerTimestamp = jest.fn(() => ({ _type: "ServerTimestamp" }));
const mockArrayUnion = jest.fn((...args: unknown[]) => ({ _type: "ArrayUnion", args }));

const mockUUID = "card-uuid-1234";
Object.defineProperty(globalThis, "crypto", {
  value: { randomUUID: jest.fn(() => mockUUID) },
  writable: true,
});

jest.mock("firebase/firestore", () => ({
  doc: (...args: unknown[]) => mockDocFn(...args),
  collection: (...args: unknown[]) => mockCollectionFn(...args),
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  getDoc: (...args: unknown[]) => mockGetDoc(...args),
  getDocs: (...args: unknown[]) => mockGetDocs(...args),
  query: (...args: unknown[]) => mockQueryFn(...args),
  where: (...args: unknown[]) => mockWhere(...args),
  serverTimestamp: () => mockServerTimestamp(),
  arrayUnion: (...args: unknown[]) => mockArrayUnion(...args),
}));

import {
  createPointCard,
  updatePointCard,
  getPointCardsByOwner,
} from "@/lib/domain/pointCard";

beforeEach(() => {
  jest.clearAllMocks();
});

// ─── createPointCard ──────────────────────────────────────────────────────────

describe("createPointCard", () => {
  test("setDoc でカードを作成し cardId を返す", async () => {
    mockSetDoc.mockResolvedValueOnce(undefined);
    mockUpdateDoc.mockResolvedValueOnce(undefined);

    const cardId = await createPointCard(
      { title: "おそとポイントカード", description: "毎日の出席を記録" },
      "staff-owner"
    );

    expect(cardId).toBe(mockUUID);
    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    const [, data] = mockSetDoc.mock.calls[0];
    expect(data).toMatchObject({
      title: "おそとポイントカード",
      description: "毎日の出席を記録",
      ownerUserIds: ["staff-owner"],
      isActive: true,
    });
    // オーナーの managedCardIds に追加
    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
  });

  test("タイトルが空の場合はエラーをスローする", async () => {
    await expect(
      createPointCard({ title: "", description: "" }, "staff-owner")
    ).rejects.toThrow();
  });
});

// ─── updatePointCard ──────────────────────────────────────────────────────────

describe("updatePointCard", () => {
  test("指定フィールドを updateDoc で更新する", async () => {
    mockUpdateDoc.mockResolvedValueOnce(undefined);

    await updatePointCard("card-001", { title: "新タイトル", isActive: false });

    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
    const [, data] = mockUpdateDoc.mock.calls[0];
    expect(data).toMatchObject({ title: "新タイトル", isActive: false });
  });
});

// ─── getPointCardsByOwner ─────────────────────────────────────────────────────

describe("getPointCardsByOwner", () => {
  test("ownerUserIds に含まれるカードのリストを返す", async () => {
    mockGetDocs.mockResolvedValueOnce({
      docs: [
        {
          id: "card-1",
          data: () => ({
            title: "カードA",
            ownerUserIds: ["staff-owner"],
            isActive: true,
          }),
        },
        {
          id: "card-2",
          data: () => ({
            title: "カードB",
            ownerUserIds: ["staff-owner"],
            isActive: true,
          }),
        },
      ],
    });

    const cards = await getPointCardsByOwner("staff-owner");

    expect(cards).toHaveLength(2);
    expect(cards[0]).toMatchObject({ id: "card-1", title: "カードA" });
  });

  test("カードがない場合は空配列を返す", async () => {
    mockGetDocs.mockResolvedValueOnce({ docs: [] });
    const cards = await getPointCardsByOwner("staff-owner");
    expect(cards).toEqual([]);
  });
});
