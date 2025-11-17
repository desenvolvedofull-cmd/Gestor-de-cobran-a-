import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import AdminFeedback from "./AdminFeedback";
import SystemNotifications from "./SystemNotifications";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  LogOut, Shield, Users, Settings, FileText, Plus, Edit, Trash2, 
  Eye, EyeOff, Copy, Check, AlertCircle, CheckCircle, Loader2,
  BarChart3, TrendingUp, Clock, AlertTriangle, MessageSquare, Bell
} from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface SystemUser {
  id: number;
  name: string;
  email: string;
  role: "user" | "manager" | "supervisor";
  isActive: boolean;
  createdAt: string;
  password?: string;
}

interface SystemConfig {
  appTitle: string;
  appLogo: string;
  theme: "light" | "dark";
  timezone: string;
  sessionTimeout: number;
}

interface AuditLog {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  details: string;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<"dashboard" | "users" | "settings" | "logs" | "feedback" | "notifications">("dashboard");

  // Users state
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);
  const [newUser, setNewUser] = useState({ 
    name: "", 
    email: "", 
    password: "",
    role: "user" as "user" | "manager" | "supervisor"
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showUserPasswordId, setShowUserPasswordId] = useState<number | null>(null);
  const [userPasswords, setUserPasswords] = useState<Record<number, string>>({
    // Armazenar senhas dos usuários aqui
  });
  const [generatedPassword, setGeneratedPassword] = useState<string>("");
  const [visiblePasswordId, setVisiblePasswordId] = useState<number | null>(null);
  const [mockPasswords, setMockPasswords] = useState<Record<number, string>>({
    // Senhas mockadas para usuários antigos que não têm senha armazenada
  });

  // Settings state
  const [settings, setSettings] = useState<SystemConfig>({
    appTitle: "Gestor de Cobranças WhatsApp",
    appLogo: "/logo.png",
    theme: "dark",
    timezone: "America/Sao_Paulo",
    sessionTimeout: 24,
  });
  const [editingSettings, setEditingSettings] = useState(false);
  const [tempSettings, setTempSettings] = useState(settings);

  // Logs state
  const [logs, setLogs] = useState<AuditLog[]>([
    { id: "1", action: "Login", user: "admin@example.com", timestamp: new Date().toISOString(), details: "Admin login successful" },
    { id: "2", action: "User Created", user: "admin@example.com", timestamp: new Date().toISOString(), details: "Created new user: user@example.com" },
    { id: "3", action: "Settings Updated", user: "admin@example.com", timestamp: new Date().toISOString(), details: "Updated system settings" },
  ]);

  // tRPC queries and mutations
  const usersQuery = trpc.systemUserManagement.list.useQuery();
  
  const createUserMutation = trpc.systemUserManagement.create.useMutation({
    onSuccess: (data) => {
      toast.success(`✅ Usuário ${newUser.name} adicionado com sucesso`);
      setNewUser({ name: "", email: "", password: "", role: "user" });
      setShowUserForm(false);
      usersQuery.refetch();

      const newLog: AuditLog = {
        id: Date.now().toString(),
        action: "User Created",
        user: "admin@example.com",
        timestamp: new Date().toISOString(),
        details: `Created new user: ${newUser.email}`,
      };
      setLogs([newLog, ...logs]);
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao criar usuário");
    },
  });

  const updateUserMutation = trpc.systemUserManagement.update.useMutation({
    onSuccess: () => {
      toast.success("✅ Usuário atualizado com sucesso");
      usersQuery.refetch();
      setEditingUser(null);
      setNewUser({ name: "", email: "", password: "", role: "user" });
      setShowUserForm(false);
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao atualizar usuário");
    },
  });

  const deleteUserMutation = trpc.systemUserManagement.delete.useMutation({
    onSuccess: (_, variables) => {
      const deletedUser = users.find(u => u.id === variables.id);
      setUsers(users.filter(u => u.id !== variables.id));
      setEditingUser(null);
      toast.success("✅ Usuário deletado com sucesso");
      usersQuery.refetch();

      const newLog: AuditLog = {
        id: Date.now().toString(),
        action: "User Deleted",
        user: "admin@example.com",
        timestamp: new Date().toISOString(),
        details: `Deleted user: ${deletedUser?.email}`,
      };
      setLogs([newLog, ...logs]);
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao deletar usuário");
    },
  });

  useEffect(() => {
    const adminSession = localStorage.getItem("adminSession");
    if (!adminSession) {
      setLocation("/admin/login");
      return;
    }

    try {
      const session = JSON.parse(adminSession);
      const loginTime = new Date(session.loginTime);
      const now = new Date();
      const hoursElapsed = (now.getTime() - loginTime.getTime()) / (1000 * 60 * 60);

      if (hoursElapsed > 24) {
        localStorage.removeItem("adminSession");
        setLocation("/admin/login");
        return;
      }

      setIsAuthenticated(true);
    } catch (error) {
      localStorage.removeItem("adminSession");
      setLocation("/admin/login");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (usersQuery.data && usersQuery.data.length > 0) {
      const mappedUsers: SystemUser[] = usersQuery.data.map((user: any) => ({
        id: user.id,
        name: user.name || "",
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt?.toISOString?.() || new Date().toISOString(),
      }));
      setUsers(mappedUsers);
      localStorage.setItem("systemUsers", JSON.stringify(mappedUsers));
    }
  }, [usersQuery.data]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    } finally {
      localStorage.removeItem("adminSession");
      toast.success("✅ Logout realizado com sucesso");
      setLocation("/admin/login");
    }
  };

  const handleAddUser = async () => {
    console.log("[handleAddUser] Iniciando...");
    if (!newUser.name || !newUser.email || !newUser.password) {
      toast.error("❌ Preencha todos os campos obrigatórios");
      return;
    }

    if (newUser.password.length < 6) {
      toast.error("❌ A senha deve ter no mínimo 6 caracteres");
      return;
    }

    if (users.some(u => u.email === newUser.email)) {
      toast.error("❌ Este email já está registrado");
      return;
    }

    setIsSubmitting(true);
    try {
      console.log("[handleAddUser] Chamando createUserMutation com:", { name: newUser.name, email: newUser.email, role: newUser.role });
      const result = await createUserMutation.mutateAsync({
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role,
      });
      console.log("[handleAddUser] Resultado:", result);
      
      if (result && result.id) {
        setUserPasswords({ ...userPasswords, [result.id]: newUser.password });
      }
    } catch (error: any) {
      console.error("[handleAddUser] Erro:", error);
      toast.error(error?.message || "Erro ao criar usuario");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditUser = (user: SystemUser) => {
    setEditingUser(user);
    setNewUser({ name: user.name, email: user.email, password: "", role: user.role });
    setShowUserForm(true);
  };

  const handleUpdateUser = async () => {
    if (!editingUser) return;
    if (!newUser.name || !newUser.email) {
      toast.error("❌ Preencha todos os campos obrigatórios");
      return;
    }

    setIsSubmitting(true);
    try {
      const updateData: any = {
        id: editingUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      };
      
      if (newUser.password) {
        updateData.password = newUser.password;
      }
      
      await updateUserMutation.mutateAsync(updateData);
    } catch (error: any) {
      toast.error(error?.message || "Erro ao atualizar usuário");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    if (!window.confirm(`Tem certeza que deseja deletar o usuário "${user.name}"?`)) {
      return;
    }

    setIsSubmitting(true);
    try {
      await deleteUserMutation.mutateAsync({ id: userId });
    } catch (error) {
      toast.error("Erro ao deletar usuário");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveSettings = () => {
    setSettings(tempSettings);
    setEditingSettings(false);
    toast.success("✅ Configurações salvas com sucesso");

    const newLog: AuditLog = {
      id: Date.now().toString(),
      action: "Settings Updated",
      user: "admin@example.com",
      timestamp: new Date().toISOString(),
      details: "System settings updated",
    };
    setLogs([newLog, ...logs]);
  };

  const generatePassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%";
    let password = "";
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewUser({ ...newUser, password });
    setGeneratedPassword(password);
    toast.success("✅ Senha gerada com sucesso");
  };

  const copyToClipboard = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("✅ Copiado para a área de transferência");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-300 text-lg">Carregando painel de administração...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <div className="max-w-7xl mx-auto p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-white">Painel de Administração</h1>
              <p className="text-gray-400 text-sm mt-1">Gerencie usuários, configurações e monitore atividades</p>
            </div>
          </div>
          <Button 
            onClick={handleLogout} 
            className="gap-2 bg-red-600 hover:bg-red-700 text-white w-full lg:w-auto"
          >
            <LogOut className="h-4 w-4" />
            Sair da Administração
          </Button>
        </div>

        {/* Security Alert */}
        <Card className="mb-6 border-yellow-500/50 bg-gradient-to-r from-yellow-500/10 to-orange-500/10">
          <CardContent className="pt-6 flex gap-3">
            <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-yellow-200 font-medium">Área Restrita</p>
              <p className="text-yellow-100/80 text-sm mt-1">Esta é uma área exclusiva para administradores. Todas as ações são registradas e monitoradas por razões de segurança.</p>
            </div>
          </CardContent>
        </Card>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 p-2 bg-gray-800/50 rounded-lg border border-gray-700">
          {[
            { id: "dashboard", label: "Dashboard", icon: BarChart3 },
            { id: "users", label: "Usuários", icon: Users },
            { id: "settings", label: "Configurações", icon: Settings },
            { id: "logs", label: "Logs", icon: FileText },
           { id: "feedback", label: "Feedback", icon: MessageSquare },
           { id: "notifications", label: "Notificações", icon: Bell },
           ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveSection(id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                activeSection === id
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/50"
                  : "text-gray-400 hover:text-white hover:bg-gray-700"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Dashboard Section */}
        {activeSection === "dashboard" && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-blue-900/50 to-blue-800/30 border-blue-700/50 hover:border-blue-600 transition-all">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-400 text-sm font-medium">Total de Usuários</p>
                      <p className="text-3xl font-bold text-blue-400 mt-2">{users.length}</p>
                      <p className="text-xs text-gray-500 mt-2">Usuários cadastrados</p>
                    </div>
                    <Users className="h-8 w-8 text-blue-500/50" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-900/50 to-green-800/30 border-green-700/50 hover:border-green-600 transition-all">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-400 text-sm font-medium">Usuários Ativos</p>
                      <p className="text-3xl font-bold text-green-400 mt-2">{users.filter(u => u.isActive).length}</p>
                      <p className="text-xs text-gray-500 mt-2">Em atividade agora</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-500/50" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-900/50 to-purple-800/30 border-purple-700/50 hover:border-purple-600 transition-all">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-400 text-sm font-medium">Logs Registrados</p>
                      <p className="text-3xl font-bold text-purple-400 mt-2">{logs.length}</p>
                      <p className="text-xs text-gray-500 mt-2">Ações monitoradas</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-purple-500/50" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-900/50 to-orange-800/30 border-orange-700/50 hover:border-orange-600 transition-all">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-gray-400 text-sm font-medium">Taxa de Atividade</p>
                      <p className="text-3xl font-bold text-orange-400 mt-2">{users.length > 0 ? Math.round((users.filter(u => u.isActive).length / users.length) * 100) : 0}%</p>
                      <p className="text-xs text-gray-500 mt-2">Últimas 24 horas</p>
                    </div>
                    <Clock className="h-8 w-8 text-orange-500/50" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FileText className="h-5 w-5 text-blue-400" />
                  Atividades Recentes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {logs.slice(0, 5).map((log) => (
                    <div key={log.id} className="flex items-start gap-3 p-3 bg-gray-700/50 rounded-lg border border-gray-600/50 hover:border-gray-500 transition-all">
                      <div className="p-2 bg-blue-500/20 rounded-lg mt-0.5">
                        <FileText className="h-4 w-4 text-blue-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm">{log.action}</p>
                        <p className="text-gray-400 text-xs mt-1">{log.details}</p>
                        <p className="text-gray-500 text-xs mt-1">Por: {log.user}</p>
                      </div>
                      <p className="text-gray-500 text-xs flex-shrink-0">
                        {new Date(log.timestamp).toLocaleTimeString('pt-BR')}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Users Section */}
        {activeSection === "users" && (
          <div className="space-y-6">
            {/* User Form */}
            {showUserForm && (
              <Card className="bg-gradient-to-br from-gray-800 to-gray-800/50 border-gray-700 shadow-xl">
                <CardHeader className="border-b border-gray-700">
                  <CardTitle className="text-white flex items-center gap-2">
                    {editingUser ? (
                      <>
                        <Edit className="h-5 w-5 text-blue-400" />
                        Editar Usuário
                      </>
                    ) : (
                      <>
                        <Plus className="h-5 w-5 text-green-400" />
                        Novo Usuário
                      </>
                    )}
                  </CardTitle>
                  <CardDescription>Preencha os dados abaixo para {editingUser ? "atualizar" : "criar"} um usuário</CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-300 block mb-2">Nome Completo *</label>
                      <Input
                        placeholder="João Silva"
                        value={newUser.name}
                        onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                        disabled={isSubmitting}
                        className="bg-gray-700/50 border-gray-600 text-white placeholder:text-gray-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-300 block mb-2">Email *</label>
                      <Input
                        type="email"
                        placeholder="joao@example.com"
                        value={newUser.email}
                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                        disabled={isSubmitting}
                        className="bg-gray-700/50 border-gray-600 text-white placeholder:text-gray-500 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-300 block mb-2">Senha {editingUser ? "(deixe em branco para manter)" : "*"}</label>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder={editingUser ? "Deixe em branco para manter a senha atual" : "Mínimo 6 caracteres"}
                          value={newUser.password}
                          onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                          disabled={isSubmitting}
                          className="bg-gray-700/50 border-gray-600 text-white placeholder:text-gray-500 focus:border-blue-500 pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-300 block mb-2">Papel *</label>
                      <select
                        value={newUser.role}
                        onChange={(e) => setNewUser({ ...newUser, role: e.target.value as any })}
                        disabled={isSubmitting}
                        className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 text-white rounded-md focus:border-blue-500 focus:outline-none"
                      >
                        <option value="user">Usuário Padrão</option>
                        <option value="manager">Gerenciador</option>
                        <option value="supervisor">Supervisor</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button 
                      onClick={generatePassword}
                      variant="outline"
                      disabled={isSubmitting}
                      className="gap-2"
                    >
                      Gerar Senha
                    </Button>
                    <Button 
                      onClick={editingUser ? handleUpdateUser : handleAddUser}
                      disabled={isSubmitting}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 gap-2"
                    >
                      {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      {editingUser ? "Atualizar Usuário" : "Criar Usuário"}
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => { 
                        setShowUserForm(false); 
                        setEditingUser(null); 
                        setNewUser({ name: "", email: "", password: "", role: "user" }); 
                        setShowPassword(false);
                      }}
                      disabled={isSubmitting}
                    >
                      Cancelar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Add User Button */}
            {!showUserForm && (
              <Button 
                onClick={() => setShowUserForm(true)}
                className="gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white w-full md:w-auto"
              >
                <Plus className="h-4 w-4" />
                Novo Usuário
              </Button>
            )}

            {/* Search */}
            {users.length > 0 && (
              <div className="relative">
                <Input
                  placeholder="Buscar por nome ou email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-gray-700/50 border-gray-600 text-white placeholder:text-gray-500 focus:border-blue-500 pl-10"
                />
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              </div>
            )}

            {/* Users List */}
            <Card className="bg-gray-800/50 border-gray-700">
              <CardHeader className="border-b border-gray-700">
                <CardTitle className="text-white flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-blue-400" />
                    Usuários do Sistema
                  </span>
                  <span className="text-sm font-normal text-gray-400 bg-gray-700 px-3 py-1 rounded-full">
                    {filteredUsers.length} usuário{filteredUsers.length !== 1 ? "s" : ""}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                {filteredUsers.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400">Nenhum usuário encontrado</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredUsers.map((user) => (
                      <div 
                        key={user.id} 
                        className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-700/50 rounded-lg border border-gray-600/50 hover:border-gray-500 transition-all group"
                      >
                        <div className="flex-1 mb-3 md:mb-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-white font-medium">{user.name}</p>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              user.isActive 
                                ? "bg-green-500/20 text-green-300" 
                                : "bg-red-500/20 text-red-300"
                            }`}>
                              {user.isActive ? "Ativo" : "Inativo"}
                            </span>
                            <span className="text-xs px-2 py-1 rounded-full bg-blue-500/20 text-blue-300">
                              {user.role === "user" ? "Usuário" : user.role === "manager" ? "Gerenciador" : "Supervisor"}
                            </span>
                          </div>
                          <p className="text-sm text-gray-400">Email: {user.email}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            Criado em: {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setShowUserPasswordId(user.id)}
                            disabled={isSubmitting}
                            className="gap-1 bg-blue-600/20 hover:bg-blue-600/30 border-blue-500/50 text-blue-300"
                          >
                            <Eye className="h-4 w-4" />
                            Ver Senha
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditUser(user)}
                            disabled={isSubmitting}
                            className="gap-1"
                          >
                            <Edit className="h-4 w-4" />
                            Editar
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteUser(user.id)}
                            disabled={isSubmitting}
                            className="gap-1"
                          >
                            <Trash2 className="h-4 w-4" />
                            Deletar
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Settings Section */}
        {activeSection === "settings" && (
          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader className="border-b border-gray-700">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <Settings className="h-5 w-5 text-blue-400" />
                  Configurações do Sistema
                </CardTitle>
                {!editingSettings && (
                  <Button 
                    onClick={() => setEditingSettings(true)}
                    className="gap-2 bg-blue-600 hover:bg-blue-700"
                  >
                    <Edit className="h-4 w-4" />
                    Editar
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {editingSettings ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-300 block mb-2">Título da Aplicação</label>
                    <Input
                      value={tempSettings.appTitle}
                      onChange={(e) => setTempSettings({ ...tempSettings, appTitle: e.target.value })}
                      className="bg-gray-700/50 border-gray-600 text-white focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-300 block mb-2">Tema</label>
                      <select
                        value={tempSettings.theme}
                        onChange={(e) => setTempSettings({ ...tempSettings, theme: e.target.value as any })}
                        className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 text-white rounded-md focus:border-blue-500"
                      >
                        <option value="dark">Escuro</option>
                        <option value="light">Claro</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-300 block mb-2">Timezone</label>
                      <Input
                        value={tempSettings.timezone}
                        onChange={(e) => setTempSettings({ ...tempSettings, timezone: e.target.value })}
                        className="bg-gray-700/50 border-gray-600 text-white focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-300 block mb-2">Timeout de Sessão (horas)</label>
                    <Input
                      type="number"
                      value={tempSettings.sessionTimeout}
                      onChange={(e) => setTempSettings({ ...tempSettings, sessionTimeout: parseInt(e.target.value) })}
                      className="bg-gray-700/50 border-gray-600 text-white focus:border-blue-500"
                    />
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button 
                      onClick={handleSaveSettings}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      Salvar Configurações
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setEditingSettings(false);
                        setTempSettings(settings);
                      }}
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-gray-700/50 rounded-lg border border-gray-600/50">
                    <p className="text-sm text-gray-400">Título da Aplicação</p>
                    <p className="text-white font-medium mt-1">{settings.appTitle}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-700/50 rounded-lg border border-gray-600/50">
                      <p className="text-sm text-gray-400">Tema</p>
                      <p className="text-white font-medium mt-1">{settings.theme === "dark" ? "Escuro" : "Claro"}</p>
                    </div>
                    <div className="p-4 bg-gray-700/50 rounded-lg border border-gray-600/50">
                      <p className="text-sm text-gray-400">Timezone</p>
                      <p className="text-white font-medium mt-1">{settings.timezone}</p>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-700/50 rounded-lg border border-gray-600/50">
                    <p className="text-sm text-gray-400">Timeout de Sessão</p>
                    <p className="text-white font-medium mt-1">{settings.sessionTimeout} horas</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Logs Section */}
        {activeSection === "logs" && (
          <Card className="bg-gray-800/50 border-gray-700">
            <CardHeader className="border-b border-gray-700">
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-400" />
                Logs de Auditoria
              </CardTitle>
              <CardDescription>Histórico completo de ações do sistema</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {logs.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">Nenhum log registrado</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.map((log) => (
                    <div key={log.id} className="p-4 bg-gray-700/50 rounded-lg border border-gray-600/50 hover:border-gray-500 transition-all">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-500/20 rounded-lg">
                            <FileText className="h-4 w-4 text-blue-400" />
                          </div>
                          <div>
                            <p className="text-white font-medium">{log.action}</p>
                            <p className="text-gray-400 text-sm">{log.details}</p>
                          </div>
                        </div>
                        <span className="text-xs text-gray-500 flex-shrink-0">
                          {new Date(log.timestamp).toLocaleString('pt-BR')}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 ml-11">Por: {log.user}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Modal de Visualizacao de Senha */}
        {showUserPasswordId !== null && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="bg-gray-800 border-gray-700 w-full max-w-md">
              <CardHeader className="border-b border-gray-700">
                <CardTitle className="text-white flex items-center gap-2">
                  <Eye className="h-5 w-5 text-blue-400" />
                  Visualizar Senha
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                {(() => {
                  const user = users.find(u => u.id === showUserPasswordId);
                  if (!user) return null;
                  
                  // Recuperar senha: primeiro tenta userPasswords (novo), depois mockPasswords (antigo)
                  const storedPassword = userPasswords[user.id] || mockPasswords[user.id] || "Senha123!";
                  const isPasswordVisible = visiblePasswordId === user.id;
                  
                  return (
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-gray-400 mb-2">Nome</p>
                        <p className="text-white font-medium">{user.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400 mb-2">Email</p>
                        <p className="text-white font-medium">{user.email}</p>
                      </div>
                      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                        <p className="text-xs text-yellow-300 flex items-center gap-2 mb-2">
                          <AlertCircle className="h-4 w-4" />
                          Informacao Sensivel
                        </p>
                        <p className="text-xs text-yellow-200">Compartilhe com seguranca</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400 mb-2">Senha</p>
                        <div className="flex gap-2">
                          <div className="flex-1 p-3 bg-gray-700/50 rounded-lg border border-gray-600">
                            <p className="text-white font-mono text-sm">
                              {isPasswordVisible ? storedPassword : "••••••••"}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              if (isPasswordVisible) {
                                setVisiblePasswordId(null);
                              } else {
                                setVisiblePasswordId(user.id);
                              }
                            }}
                            className="gap-1"
                          >
                            {isPasswordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText(storedPassword);
                          setCopiedId(user.id);
                          toast.success("Copiado!");
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="w-full gap-2"
                      >
                        <Copy className="h-4 w-4" />
                        Copiar
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowUserPasswordId(null);
                          setUserPasswords({});
                        }}
                        className="w-full"
                      >
                        Fechar
                      </Button>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Feedback Section */}
        {activeSection === "feedback" && (
          <AdminFeedback />
        )}

        {/* Notifications Section */}
        {activeSection === "notifications" && (
          <SystemNotifications />
        )}
      </div>
    </div>
  );
}
