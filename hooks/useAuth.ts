"use client";

import {
  useSession as useNextAuthSession,
  signIn,
  signOut,
} from "next-auth/react";
import { User } from "@/types/global.types";

export function useAuth() {
  const { data: session, status } = useNextAuthSession();

  const user: User | null = session?.user
    ? {
        id: (session.user as any).id || "",
        email: session.user.email || "",
        name: session.user.name || "",
        role: (session.user as any).role || "employee",
        avatar: session.user.image || undefined,
        createdAt: "",
        updatedAt: "",
      }
    : null;

  return {
    user,
    isAuthenticated: !!session,
    isLoading: status === "loading",
    login: () => signIn(),
    logout: () => signOut(),
  };
}

export default useAuth;
