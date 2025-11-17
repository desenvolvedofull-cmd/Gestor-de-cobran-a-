import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Bell, Check, Trash2, AlertCircle, CheckCircle, Info, AlertTriangle, Clock } from "lucide-react";
import { toast } from "sonner";

interface Notification {
  id: number;
  type: "success" | "error" | "warning" | "info" | "payment" | "overdue";
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
}

const mockNotifications: Notification[] = [
  {
    id: 1,
    type: "success",
    title: "Pagamento Recebido",
    message: "Pagamento de R$ 500,00 recebido de João Silva",
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    isRead: false,
  },
  {
    id: 2,
    type: "overdue",
    title: "Dívida Atrasada",
    message: "Dívida de Maria Santos venceu há 3 dias",
    timestamp: new Date(Date.now() - 1000 * 60 * 60),
    isRead: false,
  },
  {
    id: 3,
    type: "info",
    title: "Novo Cliente",
    message: "Cliente Pedro Oliveira foi adicionado ao sistema",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    isRead: true,
  },
];

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [open, setOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAsRead = (id: number) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    toast.success("Notificação marcada como lida");
  };

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
    toast.success("Todas as notificações marcadas como lidas");
  };

  const handleDelete = (id: number) => {
    setNotifications(notifications.filter((n) => n.id !== id));
    toast.success("Notificação deletada");
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "error":
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case "payment":
        return <CheckCircle className="h-5 w-5 text-blue-500" />;
      case "overdue":
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "success":
        return "border-l-green-500 bg-green-900/20";
      case "error":
        return "border-l-red-500 bg-red-900/20";
      case "warning":
        return "border-l-yellow-500 bg-yellow-900/20";
      case "payment":
        return "border-l-blue-500 bg-blue-900/20";
      case "overdue":
        return "border-l-red-500 bg-red-900/20";
      default:
        return "border-l-gray-500 bg-gray-900/20";
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Agora";
    if (diffMins < 60) return `${diffMins}m atrás`;
    if (diffHours < 24) return `${diffHours}h atrás`;
    if (diffDays < 7) return `${diffDays}d atrás`;
    return date.toLocaleDateString("pt-BR");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="relative text-gray-400 hover:text-white">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
              {unreadCount}
            </span>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-gray-800 border-gray-700 max-w-2xl max-h-[600px]">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle className="text-white">Notificações</DialogTitle>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllAsRead}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              <Check className="h-4 w-4 mr-2" />
              Marcar todas como lidas
            </Button>
          )}
        </DialogHeader>

        <div className="space-y-3 max-h-[450px] overflow-y-auto">
          {notifications.length > 0 ? (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`border-l-4 p-4 rounded-lg flex items-start justify-between gap-4 ${getNotificationColor(
                  notification.type
                )} ${!notification.isRead ? "opacity-100" : "opacity-75"}`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="flex-shrink-0 mt-1">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white text-sm">
                      {notification.title}
                    </h4>
                    <p className="text-sm text-gray-300 mt-1">
                      {notification.message}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-gray-400 mt-2">
                      <Clock className="h-3 w-3" />
                      {formatTime(notification.timestamp)}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {!notification.isRead && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="text-gray-400 hover:text-white"
                      title="Marcar como lida"
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(notification.id)}
                    className="text-red-400 hover:text-red-300"
                    title="Deletar"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <Bell className="h-12 w-12 text-gray-600 mb-4" />
              <p className="text-gray-400">Nenhuma notificação</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
