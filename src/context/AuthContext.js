"use client";

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { apiRequest } from "@/app/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children, initialUser = null }) {
  const [user, setUser] = useState(initialUser);
  const [loading, setLoading] = useState(!initialUser);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    const res = await apiRequest("/api/auth/me");
    setUser(res.ok ? res.data : null);
    // A failed lookup is reported rather than silently rendering as "signed out".
    setError(res.ok || res.status === 401 ? "" : res.message);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!initialUser) {
      refresh();
    }
  }, [initialUser, refresh]);

  return (
    <AuthContext.Provider value={{ user, loading, error, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return ctx;
}
