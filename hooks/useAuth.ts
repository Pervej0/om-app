"use client";

import { useState, useEffect, useCallback } from "react";
import {
  User,
  AuthState,
  LoginCredentials,
  AuthTokens,
} from "@/types/global.types";
import auth from "@/lib/auth";
import axiosInstance from "@/lib/axios";

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    const initializeAuth = () => {
      const user = auth.getUser();
      const isAuthenticated = auth.isAuthenticated();

      setAuthState({
        user,
        isAuthenticated,
        isLoading: false,
      });
    };

    initializeAuth();
  }, []);

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<void> => {
      setAuthState((prev) => ({ ...prev, isLoading: true }));

      try {
        const response = await axiosInstance.post<{
          user: User;
          tokens: AuthTokens;
        }>("/auth/login", credentials);

        const { user, tokens } = response.data;

        auth.setTokens(tokens);
        auth.setUser(user);

        setAuthState({
          user,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (error) {
        setAuthState((prev) => ({ ...prev, isLoading: false }));
        throw error;
      }
    },
    [],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await axiosInstance.post("/auth/logout");
    } catch {
      // Continue with logout even if API call fails
    } finally {
      auth.clearAuth();
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  }, []);

  const updateUser = useCallback((user: User): void => {
    auth.setUser(user);
    setAuthState((prev) => ({ ...prev, user }));
  }, []);

  return {
    ...authState,
    login,
    logout,
    updateUser,
  };
}

export default useAuth;
