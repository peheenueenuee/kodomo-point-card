import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  AuthError,
} from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { createUserDocument } from "@/lib/domain/user";

// ─── バリデーション型 ─────────────────────────────────────────────────────────

export type SignInErrors = Partial<{
  email: string;
  password: string;
}>;

export type SignUpErrors = Partial<{
  displayName: string;
  email: string;
  password: string;
}>;

// ─── バリデーション関数（純粋関数） ──────────────────────────────────────────

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignInInput(
  email: string,
  password: string
): SignInErrors | null {
  const errors: SignInErrors = {};

  if (!email.trim()) {
    errors.email = "メールアドレスを入力してください";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "正しいメールアドレスを入力してください";
  }

  if (!password) {
    errors.password = "パスワードを入力してください";
  }

  return Object.keys(errors).length > 0 ? errors : null;
}

export function validateSignUpInput(
  displayName: string,
  email: string,
  password: string
): SignUpErrors | null {
  const errors: SignUpErrors = {};

  if (!displayName.trim()) {
    errors.displayName = "名前を入力してください";
  }

  if (!email.trim()) {
    errors.email = "メールアドレスを入力してください";
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "正しいメールアドレスを入力してください";
  }

  if (!password) {
    errors.password = "パスワードを入力してください";
  } else if (password.length < 6) {
    errors.password = "パスワードは6文字以上で入力してください";
  }

  return Object.keys(errors).length > 0 ? errors : null;
}

// ─── Firebase Auth 操作 ────────────────────────────────────────────────────────

export async function signIn(
  email: string,
  password: string
): Promise<{ error: string | null }> {
  const validationErrors = validateSignInInput(email, password);
  if (validationErrors) {
    return { error: Object.values(validationErrors)[0] ?? "入力エラー" };
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    return { error: null };
  } catch (e) {
    return { error: mapAuthError(e as AuthError) };
  }
}

export async function signUp(
  displayName: string,
  email: string,
  password: string
): Promise<{ error: string | null }> {
  const validationErrors = validateSignUpInput(displayName, email, password);
  if (validationErrors) {
    return { error: Object.values(validationErrors)[0] ?? "入力エラー" };
  }

  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    await updateProfile(credential.user, { displayName });
    await createUserDocument(credential.user.uid, displayName, email);
    return { error: null };
  } catch (e) {
    return { error: mapAuthError(e as AuthError) };
  }
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

// ─── エラーメッセージマッピング ────────────────────────────────────────────────

function mapAuthError(error: AuthError): string {
  switch (error.code) {
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "メールアドレスまたはパスワードが正しくありません";
    case "auth/email-already-in-use":
      return "このメールアドレスはすでに使用されています";
    case "auth/too-many-requests":
      return "ログイン試行が多すぎます。しばらくしてからもう一度お試しください";
    case "auth/network-request-failed":
      return "ネットワークエラーが発生しました";
    default:
      return "エラーが発生しました。もう一度お試しください";
  }
}
