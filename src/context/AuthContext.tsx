import { createContext, useState, ReactNode, useContext } from 'react';
import { login as apiLogin } from '../api/authApi';
import { jwtDecode, JwtPayload } from 'jwt-decode';

interface DecodedToken extends JwtPayload {
  role: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  role: string | null;
  isImpersonating: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  startImpersonation: (newToken: string) => void;
  stopImpersonation: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const getInitialAuthState = (): { isAuthenticated: boolean; role: string | null; isImpersonating: boolean } => {
  const token = localStorage.getItem('accessToken');
  const originalToken = localStorage.getItem('originalToken');
  if (!token) {
    return { isAuthenticated: false, role: null, isImpersonating: false };
  }
  try {
    const decoded = jwtDecode<DecodedToken>(token);
    if (decoded.exp && decoded.exp * 1000 > Date.now()) {
      return { isAuthenticated: true, role: decoded.role, isImpersonating: !!originalToken };
    }
  } catch (error) { console.error("Invalid token:", error); }
  return { isAuthenticated: false, role: null, isImpersonating: false };
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState(getInitialAuthState());

  const login = async (email: string, password: string) => {
    const res = await apiLogin(email, password);
    if (res.accessToken) {
      localStorage.setItem('accessToken', res.accessToken);
      localStorage.removeItem('originalToken');
      const decoded = jwtDecode<DecodedToken>(res.accessToken);
      setAuthState({ isAuthenticated: true, role: decoded.role, isImpersonating: false });
    }
  };
  
  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('originalToken');
    setAuthState({ isAuthenticated: false, role: null, isImpersonating: false });
  };

  const startImpersonation = (newToken: string) => {
    const currentToken = localStorage.getItem('accessToken');
    if (currentToken) {
      localStorage.setItem('originalToken', currentToken);
    }
    localStorage.setItem('accessToken', newToken);
    const decoded = jwtDecode<DecodedToken>(newToken);
    setAuthState({ isAuthenticated: true, role: decoded.role, isImpersonating: true });
  };

  const stopImpersonation = () => {
    const adminToken = localStorage.getItem('originalToken');
    if (adminToken) {
      localStorage.setItem('accessToken', adminToken);
      localStorage.removeItem('originalToken');
      const decoded = jwtDecode<DecodedToken>(adminToken);
      setAuthState({ isAuthenticated: true, role: decoded.role, isImpersonating: false });
    }
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, logout, startImpersonation, stopImpersonation }}>
      {children}
    </AuthContext.Provider>
  );
};

// This is the custom hook that was broken
export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  // --- THIS IS THE CRITICAL FIX ---
  return context;
};