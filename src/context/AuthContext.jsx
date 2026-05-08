import { createContext, useContext, useState, useEffect } from "react";
import { onAuthChange, logout } from "../firebase/auth";

const AuthContext = createContext(null);

const SESSION_DURATION = 2 * 60 * 60 * 1000; // 2 hours in ms
const SESSION_KEY = "driveast_login_time";

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange((currentUser) => {
      if (currentUser) {
        const loginTime = localStorage.getItem(SESSION_KEY);
        const now = Date.now();

        if (loginTime) {
          const elapsed = now - parseInt(loginTime, 10);
          if (elapsed >= SESSION_DURATION) {
            // Session expired — force logout
            logout();
            localStorage.removeItem(SESSION_KEY);
            setUser(null);
            setLoading(false);
            return;
          }
        } else {
          // First login — store timestamp
          localStorage.setItem(SESSION_KEY, now.toString());
        }
        setUser(currentUser);
      } else {
        localStorage.removeItem(SESSION_KEY);
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Check session expiry every minute while app is open
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      const loginTime = localStorage.getItem(SESSION_KEY);
      if (loginTime) {
        const elapsed = Date.now() - parseInt(loginTime, 10);
        if (elapsed >= SESSION_DURATION) {
          logout();
          localStorage.removeItem(SESSION_KEY);
        }
      }
    }, 60 * 1000); // check every 60 seconds

    return () => clearInterval(interval);
  }, [user]);

  const signOut = () => {
    localStorage.removeItem(SESSION_KEY);
    return logout();
  };

  return (
    <AuthContext.Provider value={{ user, loading, signOut }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
