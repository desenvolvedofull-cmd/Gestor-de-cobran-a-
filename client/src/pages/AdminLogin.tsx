import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Mail } from "lucide-react";
import { toast } from "sonner";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error("Preencha todos os campos");
      return;
    }

    setLoading(true);

    try {
      // Credenciais de admin para validação local
      // Isso evita problemas com variáveis de ambiente no backend
      const ADMIN_EMAIL = "ajudaonline.sac@gmail.com";
      const ADMIN_PASSWORD = "15071991Hb$";
      
      const isValidAdmin = email === ADMIN_EMAIL && password === ADMIN_PASSWORD;
      
      if (isValidAdmin) {
        // Salvar sessão de admin no localStorage
        localStorage.setItem("adminSession", JSON.stringify({
          email: email,
          loginTime: new Date().toISOString(),
          isAdmin: true,
        }));
        
        toast.success("Login realizado com sucesso!");
        setLocation("/admin/dashboard");
      } else {
        toast.error("Email ou senha inválidos");
      }
    } catch (error) {
      toast.error("Erro ao fazer login");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-gray-800 border-gray-700">
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl text-white">Acesso de Administrador</CardTitle>
          <CardDescription className="text-gray-400">
            Faça login com suas credenciais de administrador
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-300 flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                autoComplete="email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-300 flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Senha
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                autoComplete="current-password"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? "Entrando..." : "Entrar"}
            </Button>

            <div className="p-3 bg-yellow-900/30 border border-yellow-700 rounded-lg text-sm text-yellow-200">
              ⚠️ Esta é uma área restrita. Apenas administradores autorizados podem acessar.
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
