
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext(null);

function decodeJwtPayload(token) {
  try {
    const payload = token.split(".")[1];
    const normalized = payload
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    const padding = "=".repeat((4 - (normalized.length % 4)) % 4);
    return JSON.parse(atob(normalized + padding));
  } catch {
    return null;
  }
}

function isUsableAccessToken(token) {
  const payload = decodeJwtPayload(token);

  return Boolean(
    payload &&
      payload.token_type === "access" &&
      payload.exp &&
      payload.exp * 1000 > Date.now(),
  );
}

function readStoredSession() {
  try {
    const savedUser = sessionStorage.getItem("univera.user");
    const savedToken = sessionStorage.getItem("univera.accessToken");

    if (
      savedUser &&
      savedToken &&
      isUsableAccessToken(savedToken)
    ) {
      return {
        user: JSON.parse(savedUser),
        accessToken: savedToken,
      };
    }
  } catch (error) {
    console.error("Session restoration failed:", error);
    sessionStorage.removeItem("univera.user");
    sessionStorage.removeItem("univera.accessToken");
  }

  return {
    user: null,
    accessToken: null,
  };
}

export function AuthProvider({ children }) {
  const [initialSession] = useState(readStoredSession);
  const [user, setUser] = useState(initialSession.user);
  const [accessToken, setAccessToken] = useState(
    initialSession.accessToken,
  );
  const loading = false;

  useEffect(() => {
    const handleInvalidSession = () => {
      setUser(null);
      setAccessToken(null);
    };

    window.addEventListener(
      "univera-auth-invalid",
      handleInvalidSession,
    );

    return () => {
      window.removeEventListener(
        "univera-auth-invalid",
        handleInvalidSession,
      );
    };
  }, []);

  const login = (userData, token) => {
    setUser(userData);
    setAccessToken(token);

    sessionStorage.setItem("univera.user", JSON.stringify(userData));
    sessionStorage.setItem("univera.accessToken", token);
  };

  const updateUser = (userData) => {
    setUser(userData);
    sessionStorage.setItem("univera.user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);

    sessionStorage.removeItem("univera.user");
    sessionStorage.removeItem("univera.accessToken");
  };

  const isAuthenticated = Boolean(user && accessToken);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        loading,
        isAuthenticated,
        login,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
