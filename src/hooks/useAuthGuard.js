"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { setAuthCookie, clearAuthCookie } from "@/lib/authCookie";

// Checks the real session and sends signed-out users to /login.
// Returns true only once we know the user is signed in.
export default function useAuthGuard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (session) {
      setAuthCookie();
    } else {
      clearAuthCookie();
      router.replace("/login");
    }
  }, [session, isPending, router]);

  return !isPending && Boolean(session);
}