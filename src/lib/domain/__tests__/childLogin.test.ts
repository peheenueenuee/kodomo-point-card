// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockSetDoc = jest.fn();
const mockDocFn = jest.fn();
const mockServerTimestamp = jest.fn(() => ({ _type: "ServerTimestamp" }));

jest.mock("firebase/firestore", () => ({
  doc: (...args: unknown[]) => mockDocFn(...args),
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  serverTimestamp: () => mockServerTimestamp(),
}));

// crypto.randomUUID をモック
const mockUUID = "test-uuid-1234-5678";
Object.defineProperty(globalThis, "crypto", {
  value: { randomUUID: jest.fn(() => mockUUID) },
  writable: true,
});

import { issueChildLoginToken, buildChildLoginUrl } from "@/lib/domain/childLogin";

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
    // expiresAt が Date であることを確認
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
