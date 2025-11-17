import { useState, useEffect } from "react";

export interface SystemUser {
  id: number;
  email: string;
  name: string;
  role: "user" | "manager" | "supervisor";
  loginTime: string;
}

export function useSystemUserAuth() {
  const [user, setUser] = useState<SystemUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkSession = () => {
    try {
      // Tentar ler o cookie via document.cookie
      const cookies = document.cookie.split("; ");
      const sessionCookie = cookies.find(c => c.startsWith("systemUserSession="));
      
      if (sessionCookie) {
        const sessionData = sessionCookie.substring("systemUserSession=".length);
        const decoded = decodeURIComponent(sessionData);
        const userData = JSON.parse(decoded);
        setUser(userData);
        setLoading(false);
        return userData;
      } else {
        setUser(null);
        setLoading(false);
        return null;
      }
    } catch (err) {
      console.error("Erro ao verificar sessão de usuário padrão:", err);
      setUser(null);
      setLoading(false);
      return null;
    }
  };

  useEffect(() => {
    checkSession();
    
    // Verificar a cada 500ms se o cookie foi criado (para sincronizar com login)
    const interval = setInterval(() => {
      checkSession();
    }, 500);
    
    // Limpar o intervalo após 5 segundos
    const timeout = setTimeout(() => {
      clearInterval(interval);
    }, 5000);
    
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  const logout = async () => {
    try {
      // Chamar a mutação de logout via tRPC
      // Isso será importado quando necessário para evitar circular dependency
      setUser(null);
      // Limpar o cookie
      document.cookie = "systemUserSession=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    } catch (err) {
      console.error("Erro ao fazer logout:", err);
      setError("Erro ao fazer logout");
    }
  };

  return {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    logout,
    checkSession, // Exportar a função para ser chamada manualmente se necessário
  };
}
