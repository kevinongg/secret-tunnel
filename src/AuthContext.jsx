import { createContext, use, useContext, useEffect, useState } from "react";

const API = "https://fsa-jwt-practice.herokuapp.com";
const AuthContext = createContext();
const tokenKey = "auth_token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState();
  const [location, setLocation] = useState("GATE");
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const storedToken = sessionStorage.getItem(tokenKey);
      if (storedToken) {
        setToken(storedToken);
        setLocation("TABLET");
      }
    } catch (e) {
      console.error("You have not signed up", e);
    }
  }, []);

  useEffect(() => {
    try {
      if (token) {
        sessionStorage.setItem(tokenKey, token);
      } else {
        sessionStorage.removeItem(tokenKey);
      }
    } catch (e) {
      console.error("Token does not exist", e);
    }
  }, [token]);

  // TODO: signup
  const signup = async (username, password) => {
    setError(null);
    try {
      const response = await fetch(`${API}/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });
      const data = await response.json();
      setToken(data.token);
      setLocation("TABLET");
    } catch (e) {
      console.error("signup error:", e);
      setError("Network error. Please check your connection and try again.");
    }
  };

  // TODO: authenticate
  const authenticate = async () => {
    setError(null);
    try {
      if (!token) {
        throw Error("No token available");
      }
      const response = await fetch(`${API}/authenticate`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      setLocation("TUNNEL");
    } catch (e) {
      console.error("authentication error", e);
      setError("Network error. Please check your connection and try again.");
    }
  };

  const value = { location, token, signup, authenticate };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw Error("useAuth must be used within an AuthProvider");
  return context;
}
