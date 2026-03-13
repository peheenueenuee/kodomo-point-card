// Firebase モジュールをモック（バリデーション関数のテストに Firebase 接続は不要）
jest.mock("@/lib/firebase/client", () => ({ auth: {} }));
jest.mock("firebase/auth", () => ({
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
  updateProfile: jest.fn(),
}));

import { validateSignInInput, validateSignUpInput } from "@/lib/domain/auth";

// ─── validateSignInInput ──────────────────────────────────────────────────────

describe("validateSignInInput", () => {
  test("正常な入力はエラーなし（null を返す）", () => {
    expect(validateSignInInput("user@example.com", "password123")).toBeNull();
  });

  test("メールが空の場合はエラー", () => {
    const result = validateSignInInput("", "password123");
    expect(result?.email).toBeDefined();
  });

  test("メール形式が不正な場合はエラー", () => {
    const result = validateSignInInput("notanemail", "password123");
    expect(result?.email).toBeDefined();
  });

  test("パスワードが空の場合はエラー", () => {
    const result = validateSignInInput("user@example.com", "");
    expect(result?.password).toBeDefined();
  });

  test("メールとパスワード両方が空の場合は両方エラー", () => {
    const result = validateSignInInput("", "");
    expect(result?.email).toBeDefined();
    expect(result?.password).toBeDefined();
  });
});

// ─── validateSignUpInput ──────────────────────────────────────────────────────

describe("validateSignUpInput", () => {
  test("正常な入力はエラーなし（null を返す）", () => {
    expect(
      validateSignUpInput("Alice", "user@example.com", "password123")
    ).toBeNull();
  });

  test("表示名が空の場合はエラー", () => {
    const result = validateSignUpInput("", "user@example.com", "password123");
    expect(result?.displayName).toBeDefined();
  });

  test("メールが空の場合はエラー", () => {
    const result = validateSignUpInput("Alice", "", "password123");
    expect(result?.email).toBeDefined();
  });

  test("メール形式が不正な場合はエラー", () => {
    const result = validateSignUpInput("Alice", "invalid", "password123");
    expect(result?.email).toBeDefined();
  });

  test("パスワードが短すぎる場合はエラー（6文字未満）", () => {
    const result = validateSignUpInput("Alice", "user@example.com", "12345");
    expect(result?.password).toBeDefined();
  });

  test("パスワードが6文字以上であればOK", () => {
    const result = validateSignUpInput(
      "Alice",
      "user@example.com",
      "123456"
    );
    expect(result).toBeNull();
  });
});
