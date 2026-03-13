// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockUpdateDoc = jest.fn();
const mockAddDoc = jest.fn();
const mockDocFn = jest.fn(() => ({ _path: "mock-ref" }));
const mockCollectionFn = jest.fn(() => ({ _path: "mock-col" }));
const mockServerTimestamp = jest.fn(() => ({ _type: "ServerTimestamp" }));
const mockIncrement = jest.fn((n: number) => ({ _type: "Increment", n }));

jest.mock("firebase/firestore", () => ({
  doc: (...args: unknown[]) => mockDocFn(...args),
  collection: (...args: unknown[]) => mockCollectionFn(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  addDoc: (...args: unknown[]) => mockAddDoc(...args),
  serverTimestamp: () => mockServerTimestamp(),
  increment: (n: number) => mockIncrement(n),
}));

import { validatePointInput, givePointManually } from "@/lib/domain/point";

beforeEach(() => {
  jest.clearAllMocks();
});

// ─── validatePointInput ────────────────────────────────────────────────────────

describe("validatePointInput", () => {
  test("正常な値はエラーなし", () => {
    expect(validatePointInput(100)).toBeNull();
    expect(validatePointInput(1)).toBeNull();
    expect(validatePointInput(9999)).toBeNull();
  });

  test("0以下はエラー", () => {
    expect(validatePointInput(0)).not.toBeNull();
    expect(validatePointInput(-1)).not.toBeNull();
  });

  test("10000以上はエラー", () => {
    expect(validatePointInput(10000)).not.toBeNull();
  });

  test("整数でない場合はエラー", () => {
    expect(validatePointInput(1.5)).not.toBeNull();
  });
});

// ─── givePointManually ────────────────────────────────────────────────────────

describe("givePointManually", () => {
  test("membership を increment で更新し pointLog を addDoc で作成する", async () => {
    mockUpdateDoc.mockResolvedValueOnce(undefined);
    mockAddDoc.mockResolvedValueOnce({ id: "log-new" });

    await givePointManually({
      cardId: "card-001",
      membershipId: "membership-001",
      delta: 100,
      operatorUserId: "parent-alice",
      reasonDetail: "よく頑張りました",
    });

    // updateDoc で pointBalance をインクリメント
    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
    const [, updateData] = mockUpdateDoc.mock.calls[0];
    expect(updateData.pointBalance).toEqual({ _type: "Increment", n: 100 });

    // addDoc で pointLog を作成
    expect(mockAddDoc).toHaveBeenCalledTimes(1);
    const [, logData] = mockAddDoc.mock.calls[0];
    expect(logData).toMatchObject({
      delta: 100,
      reason: "manual",
      reasonDetail: "よく頑張りました",
      operatorUserId: "parent-alice",
    });
  });

  test("updateDoc が失敗した場合はエラーをスローする", async () => {
    mockUpdateDoc.mockRejectedValueOnce(new Error("Write failed"));

    await expect(
      givePointManually({
        cardId: "card-001",
        membershipId: "membership-001",
        delta: 100,
        operatorUserId: "parent-alice",
        reasonDetail: "",
      })
    ).rejects.toThrow("Write failed");
  });
});
