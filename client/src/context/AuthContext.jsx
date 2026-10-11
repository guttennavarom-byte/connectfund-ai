import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadUser() {
    const token = localStorage.getItem("connectfund_token");

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await api.get("/auth/me");

      setUser(response.data.user);
    } catch (error) {
      console.error("Failed to load user:", error);

      localStorage.removeItem("connectfund_token");
      localStorage.removeItem("connectfund_user");

      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUser();
  }, []);

  async function login(email, password, role) {
    const response = await api.post("/auth/login", {
      email,
      password,
      role,
    });

    const { token, user } = response.data;

    localStorage.setItem(
      "connectfund_token",
      token
    );

    localStorage.setItem(
      "connectfund_user",
      JSON.stringify(user)
    );

    setUser(user);

    return user;
  }

  async function register(data) {
    const response = await api.post(
      "/auth/register",
      data
    );

    const { token, user } = response.data;

    localStorage.setItem(
      "connectfund_token",
      token
    );

    localStorage.setItem(
      "connectfund_user",
      JSON.stringify(user)
    );

    setUser(user);

    return user;
  }

  function logout() {
    localStorage.removeItem(
      "connectfund_token"
    );

    localStorage.removeItem(
      "connectfund_user"
    );

    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}