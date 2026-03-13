import { renderHook, act } from "@testing-library/react";
import { useAuth } from "@/hooks/useAuth";

// Firebase モジュールをモック
jest.mock("@/lib/firebase/client", () => ({ auth: { currentUser: null } }));

let authStateCallback: ((user: { uid: string; email: string } | null) => void) | null = null;

jest.mock("firebase/auth", () => ({
  onAuthStateChanged: jest.fn((_auth, callback) => {
    authStateCallback = callback;
    // unsubscribe 関数を返す
    return jest.fn();
  }),
}));

describe("useAuth", () => {
  beforeEach(() => {
    authStateCallback = null;
  });

  test("初期状態は loading=true, user=null", () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.loading).toBe(true);
    expect(result.current.user).toBeNull();
  });

  test("認証済みユーザーがいる場合は user がセットされる", async () => {
    const { result } = renderHook(() => useAuth());

    await act(async () => {
      authStateCallback?.({ uid: "user-alice", email: "alice@example.com" });
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.user).toEqual({ uid: "user-alice", email: "alice@example.com" });
  });

  test("未認証の場合は user=null, loading=false", async () => {
    const { result } = renderHook(() => useAuth());

    await act(async () => {
      authStateCallback?.(null);
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.user).toBeNull();
  });
});
