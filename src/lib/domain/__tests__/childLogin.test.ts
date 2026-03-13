// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockSetDoc = jest.fn();
const mockGetDoc = jest.fn();
const mockUpdateDoc = jest.fn();
const mockDocFn = jest.fn(() => ({ _path: "mock-ref" }));
const mockServerTimestamp = jest.fn(() => ({ _type: "ServerTimestamp" }));

jest.mock("firebase/firestore", () => ({
  doc: (...args: unknown[]) => mockDocFn(...args),
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  getDoc: (...args: unknown[]) => mockGetDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  serverTimestamp: () => mockServerTimestamp(),
}));

// crypto.randomUUID をモック
const mockUUID = "test-uuid-1234-5678";
Object.defineProperty(globalThis, "crypto", {
  value: { randomUUID: jest.fn(() => mockUUID) },
  writable: true,
});

import {
  issueChildLoginToken,
  buildChildLoginUrl,
  verifyChildLoginToken,
} from "@/lib/domain/childLogin";

beforeEach(() => {
  jest.clearAllMocks();
});

// ─── issueChildLoginToken ─────────────────────────────────────────────────────

describe("issueChildLoginToken", () => {
  test("setDoc を正しいデータで呼び出し tokenId を返す", async () => {
    mockSetDoc.mockResolvedValueOnce(undefined);

    const tokenId = await issueChildLoginToken("child-taro", "parent-alice");

    expect(tokenId).toBe(mockUUID);
    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    const [, data] = mockSetDoc.mock.calls[0];
    expect(data).toMatchObject({
      childId: "child-taro",
      issuedBy: "parent-alice",
      used: false,
    });
    expect(data.expiresAt).toBeInstanceOf(Date);
  });

  test("expiresAt は発行から約 10 分後", async () => {
    mockSetDoc.mockResolvedValueOnce(undefined);
    const before = Date.now();

    await issueChildLoginToken("child-taro", "parent-alice");

    const [, data] = mockSetDoc.mock.calls[0];
    const expiresMs = (data.expiresAt as Date).getTime();
    const tenMinutes = 10 * 60 * 1000;

    expect(expiresMs).toBeGreaterThanOrEqual(before + tenMinutes - 100);
    expect(expiresMs).toBeLessThanOrEqual(before + tenMinutes + 100);
  });

  test("setDoc が失敗した場合はエラーをスローする", async () => {
    mockSetDoc.mockRejectedValueOnce(new Error("Firestore error"));

    await expect(
      issueChildLoginToken("child-taro", "parent-alice")
    ).rejects.toThrow("Firestore error");
  });
});

// ─── buildChildLoginUrl ───────────────────────────────────────────────────────

describe("buildChildLoginUrl", () => {
  test("origin + /child-login?token={tokenId} の形式で URL を返す", () => {
    const url = buildChildLoginUrl("my-token-id", "https://example.com");
    expect(url).toBe("https://example.com/child-login?token=my-token-id");
  });

  test("origin なしの場合は /child-login?token={tokenId} を返す", () => {
    const url = buildChildLoginUrl("my-token-id");
    expect(url).toBe("/child-login?token=my-token-id");
  });
});

// ─── verifyChildLoginToken ────────────────────────────────────────────────────

describe("verifyChildLoginToken", () => {
  const validToken = {
    childId: "child-taro",
    issuedBy: "parent-alice",
    expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5分後
    used: false,
    createdAt: new Date(),
  };

  test("有効なトークンはドキュメントデータを返す", async () => {
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => validToken,
    });

    const result = await verifyChildLoginToken("valid-token");

    expect(result).toMatchObject({
      childId: "child-taro",
      issuedBy: "parent-alice",
      used: false,
    });
    // used を true に更新する
    expect(mockUpdateDoc).toHaveBeenCalledWith(
      expect.anything(),
      { used: true }
    );
  });

  test("存在しないトークンは null を返す", async () => {
    mockGetDoc.mockResolvedValueOnce({ exists: () => false });

    const result = await verifyChildLoginToken("nonexistent");

    expect(result).toBeNull();
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  test("used=true のトークンは null を返す", async () => {
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({ ...validToken, used: true }),
    });

    const result = await verifyChildLoginToken("used-token");

    expect(result).toBeNull();
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });

  test("期限切れトークンは null を返す", async () => {
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => ({
        ...validToken,
        expiresAt: new Date(Date.now() - 1000), // 1秒前に期限切れ
      }),
    });

    const result = await verifyChildLoginToken("expired-token");

    expect(result).toBeNull();
    expect(mockUpdateDoc).not.toHaveBeenCalled();
  });
});
