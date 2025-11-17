import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { useIsMobile } from "@/hooks/useMobile";
import { 
  LayoutDashboard, LogOut, PanelLeft, Users, MessageSquare, FileText, Settings, BarChart3, 
  CreditCard, Clock, User, ShoppingCart, History, Zap, TrendingUp, Beaker, Layers, Mail, 
  Phone, Eye, CheckCircle, Bot, Calendar, Send, Clock4, MessageCircle, Lightbulb, ChevronDown,
  Smartphone, Database, Sparkles, AlertCircle, Bell
} from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from './DashboardLayoutSkeleton';
import { Button } from "./ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import FeedbackForm from "./FeedbackForm";
import NotificationCenter from "./NotificationCenter";
import { TrialAlertDialog } from "./TrialAlertDialog";

interface MenuItem {
  icon: any;
  label: string;
  path: string;
}

interface MenuCategory {
  icon: any;
  label: string;
  items: MenuItem[];
}

const MENU_CATEGORIES: MenuCategory[] = [
  {
    icon: LayoutDashboard,
    label: "Dashboard",
    items: [
      { icon: LayoutDashboard, label: "Dashboard Principal", path: "/" },
    ]
  },
  {
    icon: Users,
    label: "Gestão de Clientes",
    items: [
      { icon: Users, label: "Clientes", path: "/customers" },
      { icon: Layers, label: "Segmentação", path: "/segmentation" },
    ]
  },
  {
    icon: CreditCard,
    label: "Cobranças",
    items: [
      { icon: FileText, label: "Cobranças", path: "/debts" },
      { icon: History, label: "Histórico", path: "/debts-history" },
      { icon: BarChart3, label: "Relatórios", path: "/reports" },
    ]
  },
  {
    icon: Smartphone,
    label: "WhatsApp",
    items: [
      { icon: MessageSquare, label: "Templates WhatsApp", path: "/templates" },
      { icon: Clock, label: "Agendamentos", path: "/schedules" },
      { icon: Send, label: "Dashboard WhatsApp", path: "/whatsapp-dashboard" },
      { icon: Clock4, label: "Agendar Mensagens", path: "/schedule-messages" },
    ]
  },
  {
    icon: Mail,
    label: "Email",
    items: [
      { icon: Mail, label: "Configurações Email", path: "/email-settings" },
      { icon: CheckCircle, label: "Validar Email", path: "/email-validation" },
      { icon: MessageSquare, label: "Templates Email", path: "/email-templates" },
    ]
  },
  {
    icon: Phone,
    label: "SMS / Twilio",
    items: [
      { icon: Phone, label: "Configurações SMS", path: "/twilio-settings" },
      { icon: AlertCircle, label: "Credenciais Twilio", path: "/twilio-config" },
      { icon: Send, label: "Dashboard SMS", path: "/sms-dashboard" },
      { icon: Clock4, label: "Agendar SMS", path: "/schedule-sms" },
      { icon: MessageSquare, label: "Templates SMS", path: "/sms-templates" },
    ]
  },
  {
    icon: Zap,
    label: "Automação",
    items: [
      { icon: Zap, label: "Automações", path: "/automations" },
      { icon: BarChart3, label: "Dashboard Automação", path: "/automations/dashboard" },
      { icon: MessageCircle, label: "Resposta Automática", path: "/auto-response" },
      { icon: Calendar, label: "Agendamento Inteligente", path: "/smart-scheduling" },
    ]
  },
  {
    icon: TrendingUp,
    label: "Analytics & Leads",
    items: [
      { icon: TrendingUp, label: "Análise de Conversão", path: "/conversion-analytics" },
      { icon: Beaker, label: "A/B Testing", path: "/ab-testing" },
      { icon: Lightbulb, label: "Buscar Leads com IA", path: "/search-leads" },
    ]
  },
  {
    icon: Settings,
    label: "Configurações",
    items: [
      { icon: Bot, label: "Chatbot IA", path: "/chatbot-settings" },
      { icon: Eye, label: "Logs de Comunicação", path: "/communication-logs" },
      { icon: User, label: "Meu Perfil", path: "/profile" },
      { icon: Settings, label: "Configurações Gerais", path: "/settings" },
    ]
  },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const isMobile = useIsMobile();
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(["Dashboard", "Gestão de Clientes"])
  );
  const sidebarRef = useRef<HTMLDivElement>(null);
  const systemUserLogoutMutation = trpc.systemUser.logout.useMutation();

  useEffect(() => {
    setIsLoading(false);
  }, []);

  if (isLoading || !user) {
    return <DashboardLayoutSkeleton />;
  }

  const handleLogout = async () => {
    try {
      await systemUserLogoutMutation.mutateAsync();
      if (user?.openId) {
        await logout();
      }
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout failed:", error);
      window.location.href = "/login";
    }
  };

  const toggleCategory = (categoryLabel: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryLabel)) {
      newExpanded.delete(categoryLabel);
    } else {
      newExpanded.add(categoryLabel);
    }
    setExpandedCategories(newExpanded);
  };

  return (
    <SidebarProvider>
      <Sidebar ref={sidebarRef} className="bg-gray-900 border-gray-800">
        <SidebarHeader className="border-b border-gray-800 p-4">
          <div className="flex items-center gap-3">
            {APP_LOGO && (
              <img src={APP_LOGO} alt={APP_TITLE} className="h-8 w-8 rounded" />
            )}
            <div className="flex-1 min-w-0">
              <h1 className="text-sm font-bold text-white truncate">{APP_TITLE}</h1>
              <p className="text-xs text-gray-500">Gestor de Cobranças</p>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="px-0 py-4 overflow-y-auto">
          <SidebarMenu className="space-y-1">
            {MENU_CATEGORIES.map((category) => {
              const isExpanded = expandedCategories.has(category.label);
              const hasActiveItem = category.items.some(item => location === item.path);
              
              return (
                <div key={category.label} className="space-y-1">
                  {/* Category Header */}
                  <button
                    onClick={() => toggleCategory(category.label)}
                    className={`w-full mx-2 rounded-lg transition-colors flex items-center gap-2 px-3 py-2 text-sm font-medium ${
                      hasActiveItem
                        ? "bg-blue-600 text-white"
                        : "text-gray-400 hover:bg-gray-800 hover:text-white"
                    }`}
                  >
                    <category.icon className="h-5 w-5 flex-shrink-0" />
                    <span className="flex-1 text-left">{category.label}</span>
                    <ChevronDown
                      className={`h-4 w-4 flex-shrink-0 transition-transform ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Category Items */}
                  {isExpanded && (
                    <div className="space-y-1 pl-4">
                      {category.items.map((item) => {
                        const isActive = location === item.path;
                        return (
                          <SidebarMenuItem key={item.path}>
                            <SidebarMenuButton
                              asChild
                              className={`mx-2 rounded-lg transition-colors ${
                                isActive
                                  ? "bg-blue-600 text-white"
                                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
                              }`}
                            >
                              <a href={item.path} className="flex items-center gap-3 px-3 py-2">
                                <item.icon className="h-4 w-4 flex-shrink-0" />
                                <span className="text-sm font-medium">{item.label}</span>
                              </a>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </SidebarMenu>
        </SidebarContent>

        <SidebarFooter className="border-t border-gray-800 p-3 space-y-3">
          <NotificationCenter />
          <FeedbackForm />
          <a
            href="https://wa.me/5521998484383?text=Ol%C3%A1%2C%20preciso%20de%20suporte%20no%20Gestor%20de%20Cobran%C3%A7as"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <MessageSquare className="h-4 w-4" />
            Suporte WhatsApp
          </a>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-gray-800 transition-colors w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-blue-600 text-white text-xs font-bold">
                    {user?.name?.charAt(0).toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{user?.name || "Usuário"}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email || "sem email"}</p>
                </div>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-gray-800 border-gray-700">
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-red-400 hover:bg-gray-700 cursor-pointer flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                <span>Sair</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
      </Sidebar>

      <TrialAlertDialog />
      <SidebarInset className="bg-gray-800">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-gray-700 bg-gray-900 px-6 shadow-sm">
          <SidebarTrigger className="text-gray-400 hover:text-white">
            <PanelLeft className="h-5 w-5" />
          </SidebarTrigger>
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="text-gray-400 hover:text-white hover:bg-gray-800"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}


