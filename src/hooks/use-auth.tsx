import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { findEmployeeById, type Employee } from "@/data/employees";

type AuthUser = {
  emp_id: string;
  cn_name: string;
  en_name: string;
  dept: string;
};

type AuthContextType = {
  user: AuthUser | null;
  loading: boolean;
  signIn: (empId: string) => { success: boolean; employee?: Employee; error?: string };
  signOut: () => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signIn: () => ({ success: false }),
  signOut: () => {},
});

const SESSION_KEY = "luanshya_auth_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved) {
        setUser(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
    setLoading(false);
  }, []);

  const signIn = (empId: string): { success: boolean; employee?: Employee; error?: string } => {
    const employee = findEmployeeById(empId.trim());
    if (!employee) {
      return { success: false, error: "工号不存在，请确认后重试" };
    }
    const authUser: AuthUser = {
      emp_id: employee.emp_id,
      cn_name: employee.cn_name,
      en_name: employee.en_name,
      dept: employee.dept,
    };
    setUser(authUser);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(authUser));
    return { success: true, employee };
  };

  const signOut = () => {
    setUser(null);
    sessionStorage.removeItem(SESSION_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
