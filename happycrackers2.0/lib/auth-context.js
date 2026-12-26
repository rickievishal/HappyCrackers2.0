"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { publicApi } from "@/lib/api";

const TOKEN_KEY = "happycrackers_customer_token";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isChecking, setIsChecking] = useState(true);
  const [checkError, setCheckError] = useState("");

  useEffect(() => {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setIsChecking(false);
      return;
    }

    // Exchange a legacy bearer token for an HttpOnly cookie, then discard it.
    window.localStorage.removeItem(TOKEN_KEY);
    let active = true;
    publicApi
      .get("/auth/customer/me", { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => {
        if (active) setUser(response.data.user);
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          window.localStorage.removeItem(TOKEN_KEY);
        } else {
          setCheckError("Could not validate your saved sign-in. Please try again.");
        }
      })
      .finally(() => {
        if (active) setIsChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const saveSession = useCallback((session) => {
    window.localStorage.removeItem(TOKEN_KEY);
    setUser(session.user);
    setCheckError("");
    return session.user;
  }, []);

  const signIn = useCallback(async (credentials) => {
    const response = await publicApi.post("/auth/customer/login", credentials);
    return saveSession(response.data);
  }, [saveSession]);

  const signUp = useCallback(async (account) => {
    const response = await publicApi.post("/auth/customer/register", account);
    return saveSession(response.data);
  }, [saveSession]);

  const signInWithGoogle = useCallback(async (credential) => {
    const response = await publicApi.post("/auth/customer/google", { credential });
    return saveSession(response.data);
  }, [saveSession]);

  const signOut = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setCheckError("");
    return publicApi.post("/auth/customer/logout").catch(() => {});
  }, []);

  const value = useMemo(
    () => ({ user, isChecking, checkError, signIn, signUp, signInWithGoogle, signOut }),
    [user, isChecking, checkError, signIn, signUp, signInWithGoogle, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
