import { createContext, useContext, useMemo, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");

  const isAuthenticated = !!token;

  const login = async ({ username, password }) => {
    // ⚠️ adapte l’endpoint si différent
    // Exemples possibles: "/token/" "/auth/login/" "/api-token-auth/"
    const res = await api.post("/token/", { username, password });

    // ⚠️ adapte la clé selon ta réponse (souvent: {token: "..."} )
    const t = res.data.token;
    localStorage.setItem("token", t);
    setToken(t);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
  };

  const value = useMemo(() => ({ token, isAuthenticated, login, logout }), [token, isAuthenticated]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
