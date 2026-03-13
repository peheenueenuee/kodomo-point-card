// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ db: {} }));

const mockSetDoc = jest.fn();
const mockGetDoc = jest.fn();
const mockUpdateDoc = jest.fn();
const mockDocFn = jest.fn((_, path, id) => ({ path, id }));
const mockServerTimestamp = jest.fn(() => ({ _type: "ServerTimestamp" }));

jest.mock("firebase/firestore", () => ({
  doc: (...args: unknown[]) => mockDocFn(...args),
  setDoc: (...args: unknown[]) => mockSetDoc(...args),
  getDoc: (...args: unknown[]) => mockGetDoc(...args),
  updateDoc: (...args: unknown[]) => mockUpdateDoc(...args),
  serverTimestamp: () => mockServerTimestamp(),
}));

import {
  createUserDocument,
  getUserDocument,
  updateUserRoles,
} from "@/lib/domain/user";

beforeEach(() => {
  jest.clearAllMocks();
});

// ─── createUserDocument ───────────────────────────────────────────────────────

describe("createUserDocument", () => {
  test("setDoc を正しいパスとデータで呼び出す", async () => {
    mockSetDoc.mockResolvedValueOnce(undefined);

    await createUserDocument("user-alice", "Alice", "alice@example.com");

    expect(mockSetDoc).toHaveBeenCalledTimes(1);
    const [, data] = mockSetDoc.mock.calls[0];
    expect(data).toMatchObject({
      displayName: "Alice",
      email: "alice@example.com",
      isParent: false,
      isStaff: false,
      childIds: [],
      managedCardIds: [],
    });
  });

  test("setDoc が失敗した場合はエラーをスローする", async () => {
    mockSetDoc.mockRejectedValueOnce(new Error("Firestore error"));

    await expect(
      createUserDocument("user-alice", "Alice", "alice@example.com")
    ).rejects.toThrow("Firestore error");
  });
});

// ─── getUserDocument ──────────────────────────────────────────────────────────

describe("getUserDocument", () => {
  test("ドキュメントが存在する場合はデータを返す", async () => {
    const userData = {
      displayName: "Alice",
      email: "alice@example.com",
      isParent: false,
      isStaff: false,
      childIds: [],
      managedCardIds: [],
    };
    mockGetDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => userData,
      id: "user-alice",
    });

    const result = await getUserDocument("user-alice");

    expect(result).toEqual(userData);
  });

  test("ドキュメントが存在しない場合は null を返す", async () => {
    mockGetDoc.mockResolvedValueOnce({
      exists: () => false,
      data: () => undefined,
      id: "user-alice",
    });

    const result = await getUserDocument("user-alice");

    expect(result).toBeNull();
  });
});

// ─── updateUserRoles ──────────────────────────────────────────────────────────

describe("updateUserRoles", () => {
  test("isParent と isStaff を updateDoc で更新する", async () => {
    mockUpdateDoc.mockResolvedValueOnce(undefined);

    await updateUserRoles("user-alice", { isParent: true, isStaff: false });

    expect(mockUpdateDoc).toHaveBeenCalledTimes(1);
    const [, data] = mockUpdateDoc.mock.calls[0];
    expect(data).toMatchObject({ isParent: true, isStaff: false });
  });

  test("両方 true の設定も正しく更新できる", async () => {
    mockUpdateDoc.mockResolvedValueOnce(undefined);

    await updateUserRoles("user-alice", { isParent: true, isStaff: true });

    const [, data] = mockUpdateDoc.mock.calls[0];
    expect(data).toMatchObject({ isParent: true, isStaff: true });
  });

  test("updateDoc が失敗した場合はエラーをスローする", async () => {
    mockUpdateDoc.mockRejectedValueOnce(new Error("Update failed"));

    await expect(
      updateUserRoles("user-alice", { isParent: true, isStaff: false })
    ).rejects.toThrow("Update failed");
  });
});
