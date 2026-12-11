import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  clearStoredToken,
  decodeTokenUser,
  getStoredToken,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const stored = getStoredToken();
    if (stored && !decodeTokenUser(stored)) {
      clearStoredToken();
      return null;
    }
    return stored;
  });

  const user = useMemo(() => decodeTokenUser(token), [token]);
  const isAuthenticated = Boolean(token && user);

  const setSessionToken = useCallback((newToken) => {
    setToken(newToken);
  }, []);

  const logout = useCallback(() => {
    clearStoredToken();
    setToken(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredToken();
      setToken(null);
    };

    window.addEventListener('nutrify:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('nutrify:unauthorized', handleUnauthorized);
    };
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated,
      setSessionToken,
      logout,
    }),
    [token, user, isAuthenticated, setSessionToken, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
