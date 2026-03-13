import { renderHook } from "@testing-library/react";

// useAuth をモック
const mockUseAuth = jest.fn();
jest.mock("@/hooks/useAuth", () => ({ useAuth: () => mockUseAuth() }));

// next/navigation をモック
const mockReplace = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

import { useAuthRedirect } from "@/hooks/useAuthRedirect";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("useAuthRedirect", () => {
  test("loading 中はリダイレクトしない", () => {
    mockUseAuth.mockReturnValue({ user: null, loading: true });

    renderHook(() => useAuthRedirect({ requireAuth: true }));

    expect(mockReplace).not.toHaveBeenCalled();
  });

  test("requireAuth=true で未認証の場合は /login へリダイレクト", () => {
    mockUseAuth.mockReturnValue({ user: null, loading: false });

    renderHook(() => useAuthRedirect({ requireAuth: true }));

    expect(mockReplace).toHaveBeenCalledWith("/login");
  });

  test("requireAuth=true で認証済みの場合はリダイレクトしない", () => {
    mockUseAuth.mockReturnValue({
      user: { uid: "user-alice" },
      loading: false,
    });

    renderHook(() => useAuthRedirect({ requireAuth: true }));

    expect(mockReplace).not.toHaveBeenCalled();
  });

  test("requireAuth=false で認証済みの場合は /dashboard へリダイレクト", () => {
    mockUseAuth.mockReturnValue({
      user: { uid: "user-alice" },
      loading: false,
    });

    renderHook(() => useAuthRedirect({ requireAuth: false }));

    expect(mockReplace).toHaveBeenCalledWith("/dashboard");
  });

  test("redirectTo を指定した場合はそのパスへリダイレクト", () => {
    mockUseAuth.mockReturnValue({ user: null, loading: false });

    renderHook(() =>
      useAuthRedirect({ requireAuth: true, redirectTo: "/custom-login" })
    );

    expect(mockReplace).toHaveBeenCalledWith("/custom-login");
  });
});
