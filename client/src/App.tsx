import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Debts from "./pages/Debts";
import Pricing from "./pages/Pricing";
import Payments from "./pages/Payments";
import Login from "./pages/Login";
import Templates from "./pages/Templates";
import Schedules from "./pages/Schedules";
import Chat from "./pages/Chat";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import { useAuth } from "./_core/hooks/useAuth";
import { useSystemUserAuth } from "./_core/hooks/useSystemUserAuth";
import { trpc } from "./lib/trpc";
import { Loader2 } from "lucide-react";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import SystemUserLogin from "./pages/SystemUserLogin";
import Products from "./pages/Products";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import Transactions from "./pages/Transactions";
import Feedback from "./pages/Feedback";
import AdminFeedback from "./pages/AdminFeedback";
import Automations from "./pages/Automations";
import AutomationsDashboard from "./pages/AutomationsDashboard";
import AutomationsReport from "./pages/AutomationsReport";
import TemplateEditor from "./pages/TemplateEditor";
import ConversionAnalytics from "./pages/ConversionAnalytics";
import ABTesting from "./pages/ABTesting";
import CustomerSegmentation from "./pages/CustomerSegmentation";
import EmailSettings from "./pages/EmailSettings";
import TwilioSettings from "./pages/TwilioSettings";
import SearchLeads from "./pages/SearchLeads";
import CommunicationLogs from "./pages/CommunicationLogs";
import DebtHistory from "./pages/DebtHistory";
import EmailValidation from "./pages/EmailValidation";
import ChatbotSettings from "./pages/ChatbotSettings";
import SmartScheduling from "./pages/SmartScheduling";
import AutoResponse from "./pages/AutoResponse";
import DelayedNotifications from "./pages/DelayedNotifications";
import DelayedNotificationSettings from "./pages/DelayedNotificationSettings";
import TwilioConfig from "./pages/TwilioConfig";
import SMSDashboard from "./pages/SMSDashboard";
import ScheduleSMSDashboard from "./pages/ScheduleSMSDashboard";
import SMSTemplates from "./pages/SMSTemplates";
import ChatWidget from "./components/ChatWidget";
import FAQ from "./pages/FAQ";
import WhatsAppDashboard from "./pages/WhatsAppDashboard";
import ScheduleMessages from "./pages/ScheduleMessages";
import EmailTemplates from "./pages/EmailTemplates";
import SystemNotifications from "./pages/SystemNotifications";

function ProtectedAdminRoute({ component: Component }: { component: React.ComponentType }) {
  const adminSession = localStorage.getItem("adminSession");
  
  if (!adminSession) {
    return <AdminLogin />;
  }
  
  return <Component />;
}

function DashboardRouter() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path={"/"} component={Dashboard} />
        <Route path={"/customers"} component={Customers} />
        <Route path={"\debts"} component={Debts} />
        <Route path={"\debts-history"} component={DebtHistory} />
        <Route path={"\templates"} component={Templates} />
        <Route path={"/templates/editor/:id?"} component={TemplateEditor} />
        <Route path={"/schedules"} component={Schedules} />
        <Route path={"/automations"} component={Automations} />
        <Route path={"/automations/dashboard"} component={AutomationsDashboard} />
        <Route path={"/automations/report"} component={AutomationsReport} />
        <Route path={"/conversion-analytics"} component={ConversionAnalytics} />
        <Route path={"/ab-testing"} component={ABTesting} />
        <Route path={"/segmentation"} component={CustomerSegmentation} />
        <Route path={"/email-settings"} component={EmailSettings} />
        <Route path={"/twilio-settings"} component={TwilioSettings} />
        <Route path={"/communication-logs"} component={CommunicationLogs} />
        <Route path={"/email-validation"} component={EmailValidation} />
        <Route path={"/chatbot-settings"} component={ChatbotSettings} />
        <Route path={"/smart-scheduling"} component={SmartScheduling} />
        <Route path={"/auto-response"} component={AutoResponse} />
        <Route path={"/chat"} component={Chat} />
        <Route path={"/delayed-notifications"} component={DelayedNotifications} />
        <Route path={"/delayed-notification-settings"} component={DelayedNotificationSettings} />
        <Route path={"/twilio-config"} component={TwilioConfig} />
        <Route path={"/sms-dashboard"} component={SMSDashboard} />
        <Route path={"/schedule-sms"} component={ScheduleSMSDashboard} />
        <Route path={"/templates"} component={Templates} />
        <Route path={"\sms-templates"} component={SMSTemplates} />
        <Route path={"\whatsapp-dashboard"} component={WhatsAppDashboard} />
        <Route path={"\schedule-messages"} component={ScheduleMessages} />
        <Route path={"\email-templates"} component={EmailTemplates} />
        <Route path={"\search-leads"} component={SearchLeads} />
        <Route path={"\faq"} component={FAQ} />
        <Route path={"/reports"} component={Reports} />
        <Route path={"/pricing"} component={Pricing} />
        <Route path={"/payments"} component={Payments} />
        <Route path={"/products"} component={Products} />
        <Route path={"/checkout/success"} component={CheckoutSuccess} />
        <Route path={"/transactions"} component={Transactions} />
        <Route path={"/feedback"} component={Feedback} />
        <Route path={"/settings"} component={Settings} />
        <Route path={"/profile"} component={Profile} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

function Router() {
  const { user, loading } = useAuth();
  const { user: systemUser, loading: systemUserLoading, isAuthenticated: isSystemUserAuthenticated } = useSystemUserAuth();
  const { data: currentUser, isLoading: isTRPCLoading } = trpc.auth.me.useQuery();
  
  const isAuthenticated = !!user || isSystemUserAuthenticated || !!currentUser;
  const isLoading = loading || systemUserLoading || isTRPCLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <Switch>
      {/* Rota de Login Unificada */}
      <Route path={"/login"} component={Login} />
      <Route path={"/admin/login"} component={AdminLogin} />
      <Route path={"/admin/dashboard"} component={() => <ProtectedAdminRoute component={AdminDashboard} />} />
      <Route path={"/admin/feedback"} component={() => <ProtectedAdminRoute component={AdminFeedback} />} />
      
      {/* Rotas de Usuário Padrão - Requerem autenticação via cookie systemUserSession */}
      {isAuthenticated ? (
        <Route component={DashboardRouter} />
      ) : (
        // Rota padrão - Redireciona para login
        <Route component={Login} />
      )}
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
          <ChatWidget />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
