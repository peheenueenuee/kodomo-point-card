"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

type Options = {
  requireAuth?: boolean;
  redirectTo?: string;
};

export function useAuthRedirect({ requireAuth = true, redirectTo }: Options = {}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (requireAuth && !user) {
      router.replace(redirectTo ?? "/login");
    } else if (!requireAuth && user) {
      router.replace("/dashboard");
    }
  }, [user, loading, requireAuth, redirectTo, router]);

  return { user, loading };
}
