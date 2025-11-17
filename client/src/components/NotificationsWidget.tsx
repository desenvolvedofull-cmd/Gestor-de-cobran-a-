import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, AlertCircle, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";

export default function NotificationsWidget() {
  const [, setLocation] = useLocation();
  const { data: notifications, isLoading } = trpc.delayedNotifications.list.useQuery({ 
    status: "pending",
    limit: 5 
  });

  if (isLoading) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Bell className="h-5 w-5 text-orange-500" />
            Notificações Pendentes
          </CardTitle>
          <CardDescription className="text-gray-400">Carregando...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const pendingCount = notifications?.length || 0;

  return (
    <Card className="bg-gray-800 border-gray-700 hover:border-orange-500 transition-colors">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div>
          <CardTitle className="text-white flex items-center gap-2">
            <Bell className="h-5 w-5 text-orange-500" />
            Notificações Pendentes
          </CardTitle>
          <CardDescription className="text-gray-400 mt-1">
            {pendingCount === 0 ? "Nenhuma notificação pendente" : `${pendingCount} notificação${pendingCount > 1 ? "s" : ""} aguardando`}
          </CardDescription>
        </div>
        {pendingCount > 0 && (
          <div className="bg-orange-500 text-white rounded-full h-8 w-8 flex items-center justify-center font-bold text-sm">
            {pendingCount}
          </div>
        )}
      </CardHeader>

      {pendingCount > 0 && (
        <CardContent className="space-y-3">
          {notifications?.slice(0, 3).map((notification) => (
            <div
              key={notification.id}
              className="bg-gray-700 rounded-lg p-3 border border-gray-600 hover:border-orange-500 transition-colors"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-orange-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">
                    {notification.customerName}
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    {notification.daysOverdue} dias em atraso
                  </p>
                  <p className="text-orange-400 text-sm font-semibold mt-1">
                    R$ {(notification.debtAmount / 100).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {pendingCount > 3 && (
            <p className="text-gray-400 text-xs text-center py-2">
              +{pendingCount - 3} mais notificação{pendingCount - 3 > 1 ? "s" : ""}
            </p>
          )}

          <Button
            onClick={() => setLocation("/delayed-notifications")}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white mt-4"
          >
            Ver Todas as Notificações
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        </CardContent>
      )}

      {pendingCount === 0 && (
        <CardContent>
          <div className="text-center py-6">
            <Bell className="h-8 w-8 text-gray-600 mx-auto mb-2 opacity-50" />
            <p className="text-gray-400 text-sm">Tudo em dia!</p>
            <p className="text-gray-500 text-xs mt-1">Nenhuma cobrança em atraso</p>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
