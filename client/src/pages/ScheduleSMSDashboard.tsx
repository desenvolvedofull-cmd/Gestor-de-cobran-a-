import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Trash2, Edit2, CheckCircle, Clock3, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function ScheduleSMSDashboard() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Queries
  const { data: scheduledMessages = [], refetch: refetchScheduled } = trpc.twilio.getScheduledMessages.useQuery();
  
  // Mutations
  const scheduleMutation = trpc.twilio.scheduleMessage.useMutation({
    onSuccess: () => {
      toast.success("Mensagem agendada com sucesso!");
      setPhoneNumber("");
      setMessage("");
      setScheduledFor("");
      setScheduledTime("");
      refetchScheduled();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao agendar mensagem");
    },
  });

  const cancelMutation = trpc.twilio.cancelScheduledMessage.useMutation({
    onSuccess: () => {
      toast.success("Mensagem cancelada com sucesso!");
      refetchScheduled();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao cancelar mensagem");
    },
  });

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log("handleSchedule called", { phoneNumber, message, scheduledFor, scheduledTime });
    
    if (!phoneNumber || !message || !scheduledFor || !scheduledTime) {
      toast.error("Preencha todos os campos");
      console.error("Campos vazios", { phoneNumber, message, scheduledFor, scheduledTime });
      return;
    }

    try {
      setIsLoading(true);
      
      // Criar data no formato correto
      const [year, month, day] = scheduledFor.split("-");
      const [hours, minutes] = scheduledTime.split(":");
      const dateTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), parseInt(hours), parseInt(minutes));
      
      console.log("Data/Hora criada:", dateTime);
      console.log("Data atual:", new Date());
      
      if (dateTime <= new Date()) {
        toast.error("Data e hora devem ser no futuro");
        console.error("Data no passado", { dateTime, now: new Date() });
        return;
      }

      console.log("Enviando mutacao com:", { phoneNumber, message, scheduledFor: dateTime });
      
      await scheduleMutation.mutateAsync({
        phoneNumber,
        message,
        scheduledFor: dateTime,
      });
      
      console.log("Mutacao concluida com sucesso");
    } catch (error) {
      console.error("Erro ao agendar:", error);
      toast.error("Erro ao agendar mensagem");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = (id: number) => {
    if (confirm("Tem certeza que deseja cancelar esta mensagem?")) {
      cancelMutation.mutate({ id });
    }
  };

  const pendingMessages = useMemo(
    () => scheduledMessages.filter((m) => m.status === "pending"),
    [scheduledMessages]
  );

  const sentMessages = useMemo(
    () => scheduledMessages.filter((m) => m.status === "sent"),
    [scheduledMessages]
  );

  const failedMessages = useMemo(
    () => scheduledMessages.filter((m) => m.status === "failed"),
    [scheduledMessages]
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-yellow-500">Pendente</Badge>;
      case "sent":
        return <Badge className="bg-green-500">Enviado</Badge>;
      case "failed":
        return <Badge className="bg-red-500">Falha</Badge>;
      case "cancelled":
        return <Badge className="bg-gray-500">Cancelado</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock3 className="w-4 h-4 text-yellow-500" />;
      case "sent":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "failed":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Agendar Mensagens SMS</h1>
          <p className="text-muted-foreground">
            Agende mensagens SMS para serem enviadas em data e hora específica
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Agendadas</p>
                  <p className="text-2xl font-bold">{pendingMessages.length}</p>
                </div>
                <Clock3 className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Enviadas</p>
                  <p className="text-2xl font-bold">{sentMessages.length}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Falhas</p>
                  <p className="text-2xl font-bold">{failedMessages.length}</p>
                </div>
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Agendar Nova Mensagem</CardTitle>
                <CardDescription>Preencha os dados para agendar um SMS</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSchedule} className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Número de Telefone</label>
                    <Input
                      placeholder="+55 11 99999-9999"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">Mensagem</label>
                    <Textarea
                      placeholder="Digite sua mensagem..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      disabled={isLoading}
                      rows={4}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {message.length} caracteres
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-sm font-medium">Data</label>
                      <Input
                        type="date"
                        value={scheduledFor}
                        onChange={(e) => setScheduledFor(e.target.value)}
                        disabled={isLoading}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Hora</label>
                      <Input
                        type="time"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading || scheduleMutation.isPending}
                  >
                    {scheduleMutation.isPending ? "Agendando..." : "Agendar Mensagem"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Messages List */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Mensagens Agendadas</CardTitle>
                <CardDescription>
                  {scheduledMessages.length} mensagens no total
                </CardDescription>
              </CardHeader>
              <CardContent>
                {scheduledMessages.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">
                      Nenhuma mensagem agendada ainda
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto">
                    {scheduledMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {getStatusIcon(msg.status)}
                            {getStatusBadge(msg.status)}
                          </div>
                          {msg.status === "pending" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCancel(msg.id)}
                              disabled={cancelMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>

                        <p className="font-medium text-sm mb-1">
                          {msg.body?.substring(0, 100)}
                          {msg.body && msg.body.length > 100 ? "..." : ""}
                        </p>

                        <div className="space-y-1 text-xs text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">Para:</span>
                            <span>{msg.phoneNumber || "N/A"}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {msg.scheduledFor
                                ? format(new Date(msg.scheduledFor), "dd 'de' MMMM 'às' HH:mm", {
                                    locale: ptBR,
                                  })
                                : "N/A"}
                            </span>
                          </div>
                          {msg.sentAt && (
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span>
                                Enviado em{" "}
                                {format(new Date(msg.sentAt), "dd/MM/yyyy HH:mm", {
                                  locale: ptBR,
                                })}
                              </span>
                            </div>
                          )}
                          {msg.errorMessage && (
                            <div className="text-red-500">
                              Erro: {msg.errorMessage}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
