import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { AlertCircle, Bell, CheckCircle2, Trash2, Eye, EyeOff } from "lucide-react";
import { Link } from "wouter";

export default function DelayedNotifications() {
  const { data: notifications, isLoading, refetch } = trpc.delayedNotifications.list.useQuery();
  const markAsReadMutation = trpc.delayedNotifications.markAsRead.useMutation();
  const dismissMutation = trpc.delayedNotifications.dismiss.useMutation();
  const [filter, setFilter] = useState<"all" | "pending" | "read" | "dismissed">("all");

  const handleMarkAsRead = async (id: number) => {
    try {
      await markAsReadMutation.mutateAsync({ id });
      refetch();
      toast.success("Marcado como lido");
    } catch (error) {
      toast.error("Erro ao marcar como lido");
    }
  };

  const handleDismiss = async (id: number) => {
    try {
      await dismissMutation.mutateAsync({ id });
      refetch();
      toast.success("Notificação descartada");
    } catch (error) {
      toast.error("Erro ao descartar notificação");
    }
  };

  const filteredNotifications = notifications?.filter((n) => {
    if (filter === "all") return true;
    return n.notificationStatus === filter;
  }) || [];

  const pendingCount = notifications?.filter((n) => n.notificationStatus === "pending").length || 0;
  const readCount = notifications?.filter((n) => n.notificationStatus === "read").length || 0;
  const dismissedCount = notifications?.filter((n) => n.notificationStatus === "dismissed").length || 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Notificações de Atraso</h1>
          <p className="text-muted-foreground mt-2">
            Visualize e gerencie notificações de clientes com atraso
          </p>
        </div>
        <Link href="/delayed-notification-settings">
          <Button variant="outline">Configurações</Button>
        </Link>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pendentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Lidas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{readCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Descartadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">{dismissedCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        <Button
          variant={filter === "all" ? "default" : "outline"}
          onClick={() => setFilter("all")}
          size="sm"
        >
          Todas ({notifications?.length || 0})
        </Button>
        <Button
          variant={filter === "pending" ? "default" : "outline"}
          onClick={() => setFilter("pending")}
          size="sm"
        >
          Pendentes ({pendingCount})
        </Button>
        <Button
          variant={filter === "read" ? "default" : "outline"}
          onClick={() => setFilter("read")}
          size="sm"
        >
          Lidas ({readCount})
        </Button>
        <Button
          variant={filter === "dismissed" ? "default" : "outline"}
          onClick={() => setFilter("dismissed")}
          size="sm"
        >
          Descartadas ({dismissedCount})
        </Button>
      </div>

      {/* Lista de Notificações */}
      {filteredNotifications.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">
                {notifications?.length === 0
                  ? "Nenhuma notificação de atraso ainda"
                  : `Nenhuma notificação com status "${filter}"`}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notification) => (
            <Card
              key={notification.id}
              className={`${
                notification.notificationStatus === "pending"
                  ? "border-orange-200 bg-orange-50"
                  : notification.notificationStatus === "dismissed"
                  ? "border-gray-200 bg-gray-50 opacity-60"
                  : ""
              }`}
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{notification.title}</h3>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          notification.notificationStatus === "pending"
                            ? "bg-orange-200 text-orange-800"
                            : notification.notificationStatus === "read"
                            ? "bg-blue-200 text-blue-800"
                            : "bg-gray-200 text-gray-800"
                        }`}
                      >
                        {notification.notificationStatus === "pending"
                          ? "Pendente"
                          : notification.notificationStatus === "read"
                          ? "Lida"
                          : "Descartada"}
                      </span>
                    </div>

                    <p className="text-sm text-muted-foreground mb-3">
                      {notification.message}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <span className="font-medium">Cliente:</span> {notification.customerName}
                      </div>
                      <div>
                        <span className="font-medium">Dias em Atraso:</span>{" "}
                        <span className="text-red-600 font-semibold">
                          {notification.daysOverdue}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Valor:</span> R${" "}
                        {(notification.debtAmount / 100).toFixed(2)}
                      </div>
                      <div>
                        <span className="font-medium">Data de Vencimento:</span>{" "}
                        {new Date(notification.dueDate).toLocaleDateString("pt-BR")}
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      Criada em {new Date(notification.createdAt).toLocaleString("pt-BR")}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    {notification.notificationStatus === "pending" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleMarkAsRead(notification.id)}
                        disabled={markAsReadMutation.isPending}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Lido
                      </Button>
                    )}
                    {notification.notificationStatus !== "dismissed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDismiss(notification.id)}
                        disabled={dismissMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Descartar
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Informações */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <CheckCircle2 className="w-5 h-5" />
            Informações Importantes
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-800 space-y-2">
          <p>
            ✓ Notificações são criadas automaticamente no dashboard
          </p>
          <p>
            ✓ Nenhuma notificação é enviada para o celular
          </p>
          <p>
            ✓ Você pode configurar para receber também por email
          </p>
          <p>
            ✓ Marque como lida para rastrear quais notificações você já viu
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
