import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Lock, Mail, Shield, User, MessageCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { APP_LOGO, APP_TITLE } from "@/const";

type LoginMode = "user" | "admin";

export default function Login() {
  const [, setLocation] = useLocation();
  const [loginMode, setLoginMode] = useState<LoginMode>("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // tRPC mutations
  const userLoginMutation = trpc.systemUser.login.useMutation({
    onSuccess: () => {
      console.log("[Login] onSuccess chamado");
      toast.success("Login realizado com sucesso!");
      setEmail("");
      setPassword("");
      // Aguardar um pouco para o cookie ser criado antes de redirecionar
      setTimeout(() => {
        window.location.href = "/";
      }, 100);
    },
    onError: (error) => {
      console.log("[Login] onError chamado:", error);
      toast.error(error.message || "Erro ao fazer login");
    },
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Preencha todos os campos");
      return;
    }

    console.log("[Login] Iniciando login com email:", email);
    setIsLoading(true);

    try {
      if (loginMode === "user") {
        console.log("[Login] Chamando userLoginMutation");
        await userLoginMutation.mutateAsync({ email, password });
      } else {
        // Login administrativo - validação local sem chamar backend
        console.log("[Login] Validando credenciais de admin localmente");
        
        const ADMIN_EMAIL = "ajudaonline.sac@gmail.com";
        const ADMIN_PASSWORD = "15071991Hb$";
        
        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
          // Salvar sessão de admin no localStorage
          localStorage.setItem("adminSession", JSON.stringify({
            email: email,
            loginTime: new Date().toISOString(),
            isAdmin: true,
          }));
          
          toast.success("Login administrativo realizado com sucesso!");
          setEmail("");
          setPassword("");
          
          // Redirecionar para painel administrativo
          setTimeout(() => {
            setLocation("/admin/dashboard");
          }, 100);
        } else {
          toast.error("Email ou senha inválidos");
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{
      backgroundImage: 'url(/login-bg.jpg)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed'
    }}>
      {/* Overlay para melhor legibilidade */}
      <div className="absolute inset-0 bg-black/40"></div>
      <div className="relative z-10 w-full max-w-md">
        {/* Logo e Título */}
        <div className="text-center mb-8">
          {APP_LOGO && (
            <img src={APP_LOGO} alt={APP_TITLE} className="h-12 w-12 mx-auto mb-4" />
          )}
          <h1 className="text-3xl font-bold text-white mb-2">{APP_TITLE}</h1>
          <p className="text-slate-400">Sistema de Gestão de Cobranças</p>
        </div>

        {/* Seletor de Modo */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setLoginMode("user")}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
              loginMode === "user"
                ? "bg-blue-600 text-white shadow-lg"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
          >
            <User className="inline-block mr-2 h-4 w-4" />
            Login de Usuário
          </button>
          <button
            onClick={() => setLoginMode("admin")}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
              loginMode === "admin"
                ? "bg-red-600 text-white shadow-lg"
                : "bg-slate-700 text-slate-300 hover:bg-slate-600"
            }`}
          >
            <Shield className="inline-block mr-2 h-4 w-4" />
            Acesso Administrativo
          </button>
        </div>

        {/* Formulário de Login */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">
              {loginMode === "user" ? "Login de Usuário" : "Login Administrativo"}
            </CardTitle>
            <CardDescription className="text-slate-400">
              {loginMode === "user"
                ? "Acesse sua conta para gerenciar cobranças"
                : "Acesso restrito ao painel administrativo"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  <Mail className="inline-block mr-2 h-4 w-4" />
                  Email
                </label>
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  <Lock className="inline-block mr-2 h-4 w-4" />
                  Senha
                </label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                  disabled={isLoading}
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className={`w-full font-semibold py-2 ${
                  loginMode === "user"
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-red-600 hover:bg-red-700"
                } text-white`}
              >
                {isLoading ? "Autenticando..." : "Entrar"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Botão de Suporte WhatsApp */}
        <a
          href="https://wa.me/5521998484383?text=Olá%2C%20preciso%20de%20suporte%20no%20Gestor%20de%20Cobranças"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-lg"
        >
          <MessageCircle className="h-5 w-5" />
          Suporte WhatsApp
        </a>

      </div>
    </div>
  );
}
