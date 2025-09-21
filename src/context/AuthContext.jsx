import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContextContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch("/api/users/me", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(async res => {
          if (res.status === 401) {
            localStorage.removeItem("token");
            setUser(null);
            return null;
          }
          return res.json();
        })
        .then(u => {
          if (u) {
            setUser({
              name: u.name || "",
              email: u.email || "",
              ...u
            });
          }
        })
        .catch(() => setUser(null))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }

    const handleUserUpdated = (e) => {
      setUser(prevUser => ({
        ...prevUser,
        ...e.detail
      }));
    };
    window.addEventListener("userUpdated", handleUserUpdated);
    return () => {
      window.removeEventListener("userUpdated", handleUserUpdated);
    };
  }, []);

  const login = async (email, password) => {
    const res = await fetch("/api/users/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (res.ok && data.token) {
      localStorage.setItem("token", data.token);
      setUser(data.user);
      window.dispatchEvent(new CustomEvent("userLoggedIn", { detail: data.user }));
      return data.user;
    } else {
      throw new Error("Credenciales incorrectas");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}


